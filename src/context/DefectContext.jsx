import { createContext, useContext, useEffect, useReducer, useSyncExternalStore } from 'react'
import { seedDefects } from '../data/seed'

const STORAGE_KEY = 'defectloop.v1'

const DefectContext = createContext(null)

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.defects) && parsed.defects.length) return parsed.defects
    }
  } catch {
    /* ignore */
  }
  return seedDefects
}

function nextId(defects) {
  const nums = defects
    .map((d) => Number(String(d.id).replace(/\D/g, '')))
    .filter((n) => !Number.isNaN(n))
  const max = nums.length ? Math.max(...nums) : 1000
  return `DEF-${max + 1}`
}

function deriveStatus(defect) {
  if (defect.status === 'reopened') return 'reopened'
  if (defect.verification?.effective === true) return 'closed'
  if (defect.verification?.effective === false) return 'reopened'

  const hasRoot =
    defect.rootCause?.category && defect.rootCause?.description
  const actions = defect.correctiveActions || []
  const allDone = actions.length > 0 && actions.every((a) => a.status === 'done')
  const anyActions = actions.length > 0

  if (allDone) return 'verifying'
  if (anyActions && hasRoot) return 'correcting'
  if (hasRoot) return 'correcting'
  if (defect.status === 'investigating' || defect.rootCause?.investigatedBy) {
    return 'investigating'
  }
  return defect.status === 'open' ? 'open' : defect.status || 'open'
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_DEFECT': {
      const defect = {
        ...action.payload,
        id: nextId(state),
        status: 'open',
        rootCause: {
          category: '',
          description: '',
          investigatedBy: '',
          investigatedAt: null,
        },
        correctiveActions: [],
        verification: {
          effective: null,
          notes: '',
          verifiedBy: '',
          verifiedAt: null,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      return [defect, ...state]
    }
    case 'UPDATE_DEFECT': {
      return state.map((d) => {
        if (d.id !== action.id) return d
        const next = {
          ...d,
          ...action.patch,
          updatedAt: new Date().toISOString(),
        }
        if (!action.patch.status) {
          next.status = deriveStatus(next)
        }
        return next
      })
    }
    case 'SET_ROOT_CAUSE': {
      return state.map((d) => {
        if (d.id !== action.id) return d
        const next = {
          ...d,
          rootCause: {
            ...d.rootCause,
            ...action.rootCause,
            investigatedAt:
              action.rootCause.investigatedAt || new Date().toISOString(),
          },
          updatedAt: new Date().toISOString(),
        }
        next.status = deriveStatus(next)
        return next
      })
    }
    case 'ADD_ACTION': {
      return state.map((d) => {
        if (d.id !== action.id) return d
        const ca = {
          id: `ca-${Date.now()}`,
          status: 'todo',
          completedAt: null,
          ...action.action,
        }
        const next = {
          ...d,
          correctiveActions: [...d.correctiveActions, ca],
          updatedAt: new Date().toISOString(),
        }
        next.status = deriveStatus(next)
        return next
      })
    }
    case 'TOGGLE_ACTION': {
      return state.map((d) => {
        if (d.id !== action.id) return d
        const correctiveActions = d.correctiveActions.map((ca) => {
          if (ca.id !== action.actionId) return ca
          const done = ca.status !== 'done'
          return {
            ...ca,
            status: done ? 'done' : 'todo',
            completedAt: done ? new Date().toISOString() : null,
          }
        })
        const next = {
          ...d,
          correctiveActions,
          updatedAt: new Date().toISOString(),
        }
        next.status = deriveStatus(next)
        return next
      })
    }
    case 'VERIFY': {
      return state.map((d) => {
        if (d.id !== action.id) return d
        const verification = {
          ...d.verification,
          ...action.verification,
          verifiedAt: new Date().toISOString(),
        }
        const next = {
          ...d,
          verification,
          status: verification.effective ? 'closed' : 'reopened',
          updatedAt: new Date().toISOString(),
        }
        return next
      })
    }
    case 'RESET':
      return seedDefects
    default:
      return state
  }
}

function subscribeStorage(cb) {
  window.addEventListener('storage', cb)
  return () => window.removeEventListener('storage', cb)
}

export function DefectProvider({ children }) {
  const [defects, dispatch] = useReducer(reducer, null, loadInitial)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ defects }))
  }, [defects])

  // Keep SSR/hydration quiet; also expose a trivial store for future sync
  useSyncExternalStore(subscribeStorage, () => STORAGE_KEY, () => STORAGE_KEY)

  const value = {
    defects,
    addDefect: (payload) => dispatch({ type: 'ADD_DEFECT', payload }),
    updateDefect: (id, patch) => dispatch({ type: 'UPDATE_DEFECT', id, patch }),
    setRootCause: (id, rootCause) =>
      dispatch({ type: 'SET_ROOT_CAUSE', id, rootCause }),
    addAction: (id, action) => dispatch({ type: 'ADD_ACTION', id, action }),
    toggleAction: (id, actionId) =>
      dispatch({ type: 'TOGGLE_ACTION', id, actionId }),
    verify: (id, verification) => dispatch({ type: 'VERIFY', id, verification }),
    resetDemo: () => dispatch({ type: 'RESET' }),
  }

  return (
    <DefectContext.Provider value={value}>{children}</DefectContext.Provider>
  )
}

export function useDefects() {
  const ctx = useContext(DefectContext)
  if (!ctx) throw new Error('useDefects must be used within DefectProvider')
  return ctx
}

export function getOpenLoops(defects) {
  return defects.filter((d) => !['closed'].includes(d.status))
}

export function getRepeatGroups(defects) {
  const map = new Map()
  for (const d of defects) {
    const key = `${d.defectType}::${d.machineId}`
    if (!map.has(key)) {
      map.set(key, {
        key,
        defectType: d.defectType,
        machineId: d.machineId,
        defects: [],
      })
    }
    map.get(key).defects.push(d)
  }
  return [...map.values()]
    .filter((g) => g.defects.length >= 2)
    .map((g) => ({
      ...g,
      defects: [...g.defects].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      ),
      openCount: g.defects.filter((d) => d.status !== 'closed').length,
      failedVerification: g.defects.filter(
        (d) => d.verification?.effective === false,
      ).length,
    }))
    .sort((a, b) => b.defects.length - a.defects.length)
}
