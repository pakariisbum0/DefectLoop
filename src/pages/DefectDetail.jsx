import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { format, formatDistanceToNow } from 'date-fns'
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Plus,
} from 'lucide-react'
import { MACHINES, ROOT_CAUSE_CATEGORIES } from '../data/seed'
import { useDefects } from '../context/DefectContext'
import { LoopProgress, SeverityBadge, StatusBadge } from '../components/Badges'

export default function DefectDetail() {
  const { id } = useParams()
  const {
    defects,
    setRootCause,
    addAction,
    toggleAction,
    verify,
  } = useDefects()

  const defect = defects.find((d) => d.id === id)
  const machine = MACHINES.find((m) => m.id === defect?.machineId)

  const siblings = useMemo(() => {
    if (!defect) return []
    return defects.filter(
      (d) =>
        d.id !== defect.id &&
        d.defectType === defect.defectType &&
        d.machineId === defect.machineId,
    )
  }, [defects, defect])

  const [rootForm, setRootForm] = useState(null)
  const [actionForm, setActionForm] = useState({
    title: '',
    assignee: '',
    dueDate: '',
  })
  const [verifyForm, setVerifyForm] = useState({
    notes: '',
    verifiedBy: '',
  })

  if (!defect) {
    return (
      <div className="panel">
        <div className="empty">
          Defect not found.{' '}
          <Link to="/">Back to board</Link>
        </div>
      </div>
    )
  }

  const rootEditing =
    rootForm ||
    (!defect.rootCause?.category
      ? {
          category: 'machine',
          description: '',
          investigatedBy: '',
        }
      : null)

  const allActionsDone =
    defect.correctiveActions.length > 0 &&
    defect.correctiveActions.every((a) => a.status === 'done')
  const canVerify =
    allActionsDone &&
    defect.rootCause?.category &&
    defect.verification?.effective == null

  function saveRoot(e) {
    e.preventDefault()
    const data = rootForm || rootEditing
    if (!data?.description?.trim() || !data?.investigatedBy?.trim()) return
    setRootCause(defect.id, {
      category: data.category,
      description: data.description.trim(),
      investigatedBy: data.investigatedBy.trim(),
    })
    setRootForm(null)
  }

  function saveAction(e) {
    e.preventDefault()
    if (!actionForm.title.trim() || !actionForm.assignee.trim() || !actionForm.dueDate) {
      return
    }
    addAction(defect.id, {
      title: actionForm.title.trim(),
      assignee: actionForm.assignee.trim(),
      dueDate: new Date(actionForm.dueDate).toISOString(),
    })
    setActionForm({ title: '', assignee: '', dueDate: '' })
  }

  function submitVerify(effective) {
    if (!verifyForm.verifiedBy.trim()) return
    verify(defect.id, {
      effective,
      notes: verifyForm.notes.trim(),
      verifiedBy: verifyForm.verifiedBy.trim(),
    })
  }

  return (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>

      <header className="page-header">
        <div>
          <div className="defect-id" style={{ marginBottom: 6 }}>{defect.id}</div>
          <h1 style={{ textTransform: 'none', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
            {defect.title}
          </h1>
          <p>{defect.description}</p>
        </div>
        <div className="split-actions">
          <SeverityBadge severity={defect.severity} />
          <StatusBadge status={defect.status} />
        </div>
      </header>

      <LoopProgress status={defect.status} />

      {siblings.length > 0 && (
        <div className="alert-banner">
          <XCircle size={20} />
          <div>
            <strong>Repeat signal:</strong> {siblings.length} prior occurrence
            {siblings.length > 1 ? 's' : ''} of{' '}
            <em>{defect.defectType}</em> on{' '}
            {machine?.name || defect.machineId}.{' '}
            <Link to="/repeats" style={{ textDecoration: 'underline' }}>
              View repeat report
            </Link>
          </div>
        </div>
      )}

      {defect.verification?.effective === true && (
        <div className="alert-banner ok">
          <CheckCircle2 size={20} />
          <div>
            <strong>Loop closed.</strong> Fix verified effective by{' '}
            {defect.verification.verifiedBy} on{' '}
            {format(new Date(defect.verification.verifiedAt), 'MMM d, yyyy')}.
            {defect.verification.notes ? ` ${defect.verification.notes}` : ''}
          </div>
        </div>
      )}

      {defect.verification?.effective === false && (
        <div className="alert-banner">
          <XCircle size={20} />
          <div>
            <strong>Verification failed — loop reopened.</strong>{' '}
            {defect.verification.notes}
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <h2>Context</h2>
            </div>
            <div className="panel-body">
              <div className="form-grid">
                <div>
                  <div className="muted">Type</div>
                  <strong>{defect.defectType}</strong>
                </div>
                <div>
                  <div className="muted">Machine</div>
                  <strong>{machine ? machine.name : defect.machineId}</strong>
                  {machine && (
                    <div className="muted">{machine.line} · {machine.id}</div>
                  )}
                </div>
                <div>
                  <div className="muted">Batch</div>
                  <strong>{defect.batchId}</strong>
                </div>
                <div>
                  <div className="muted">Reported</div>
                  <strong>{defect.reportedBy}</strong>
                  <div className="muted">
                    {formatDistanceToNow(new Date(defect.createdAt), {
                      addSuffix: true,
                    })}
                  </div>
                </div>
              </div>

              {defect.photos?.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <div className="muted" style={{ marginBottom: 6 }}>
                    Photo evidence
                  </div>
                  <div className="photo-gallery">
                    {defect.photos.map((src, i) => (
                      <img key={i} src={src} alt={`Evidence ${i + 1}`} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Root cause</h2>
              {defect.rootCause?.category && !rootForm && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    setRootForm({
                      category: defect.rootCause.category,
                      description: defect.rootCause.description,
                      investigatedBy: defect.rootCause.investigatedBy,
                    })
                  }
                >
                  Edit
                </button>
              )}
            </div>
            <div className="panel-body">
              {rootEditing ? (
                <form className="form-grid" onSubmit={saveRoot}>
                  <div className="field">
                    <label>Category (6M)</label>
                    <select
                      value={rootForm?.category || rootEditing.category}
                      onChange={(e) =>
                        setRootForm((f) => ({
                          ...(f || rootEditing),
                          category: e.target.value,
                        }))
                      }
                    >
                      {ROOT_CAUSE_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Investigated by</label>
                    <input
                      value={rootForm?.investigatedBy ?? ''}
                      onChange={(e) =>
                        setRootForm((f) => ({
                          ...(f || rootEditing),
                          investigatedBy: e.target.value,
                        }))
                      }
                      placeholder="Name"
                      required
                    />
                  </div>
                  <div className="field full">
                    <label>Root cause finding</label>
                    <textarea
                      value={rootForm?.description ?? ''}
                      onChange={(e) =>
                        setRootForm((f) => ({
                          ...(f || rootEditing),
                          description: e.target.value,
                        }))
                      }
                      placeholder="What actually caused this — not just symptoms"
                      required
                    />
                  </div>
                  <div className="full split-actions">
                    <button type="submit" className="btn btn-steel">
                      Save root cause
                    </button>
                    {defect.rootCause?.category && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setRootForm(null)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <>
                  <div className="badge status-investigating" style={{ marginBottom: 10 }}>
                    {ROOT_CAUSE_CATEGORIES.find(
                      (c) => c.id === defect.rootCause.category,
                    )?.label || defect.rootCause.category}
                  </div>
                  <p style={{ margin: '0 0 0.75rem', lineHeight: 1.5 }}>
                    {defect.rootCause.description}
                  </p>
                  <div className="muted">
                    {defect.rootCause.investigatedBy}
                    {defect.rootCause.investigatedAt &&
                      ` · ${format(new Date(defect.rootCause.investigatedAt), 'MMM d, yyyy')}`}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <h2>Corrective actions</h2>
            </div>
            <div className="panel-body">
              {defect.correctiveActions.length === 0 ? (
                <p className="muted" style={{ marginTop: 0 }}>
                  No corrective tasks yet. Add actions that address the root
                  cause — not just scrap / rework.
                </p>
              ) : (
                <div className="stack">
                  {defect.correctiveActions.map((a) => {
                    const overdue =
                      a.status !== 'done' && new Date(a.dueDate) < new Date()
                    return (
                      <label
                        key={a.id}
                        className={`action-item${a.status === 'done' ? ' done' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={a.status === 'done'}
                          onChange={() => toggleAction(defect.id, a.id)}
                        />
                        <div>
                          <div
                            className={`action-title${a.status === 'done' ? ' strike' : ''}`}
                          >
                            {a.title}
                          </div>
                          <div className="muted">
                            {a.assignee} · due{' '}
                            {format(new Date(a.dueDate), 'MMM d')}
                            {a.completedAt &&
                              ` · done ${format(new Date(a.completedAt), 'MMM d')}`}
                          </div>
                        </div>
                        {overdue && (
                          <span className="badge sev-major">overdue</span>
                        )}
                      </label>
                    )
                  })}
                </div>
              )}

              {defect.status !== 'closed' && (
                <form className="inline-form" onSubmit={saveAction}>
                  <div className="muted" style={{ fontWeight: 650 }}>
                    <Plus size={14} style={{ verticalAlign: -2 }} /> Add corrective
                    task
                  </div>
                  <div className="field">
                    <label>Task</label>
                    <input
                      value={actionForm.title}
                      onChange={(e) =>
                        setActionForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder="What will prevent recurrence?"
                      required
                    />
                  </div>
                  <div className="form-grid">
                    <div className="field">
                      <label>Assignee</label>
                      <input
                        value={actionForm.assignee}
                        onChange={(e) =>
                          setActionForm((f) => ({
                            ...f,
                            assignee: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Due date</label>
                      <input
                        type="date"
                        value={actionForm.dueDate}
                        onChange={(e) =>
                          setActionForm((f) => ({
                            ...f,
                            dueDate: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-ghost btn-sm">
                    Add task
                  </button>
                </form>
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Verify effectiveness</h2>
            </div>
            <div className="panel-body">
              {!defect.rootCause?.category || defect.correctiveActions.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  Complete root-cause investigation and at least one corrective
                  action before verifying.
                </p>
              ) : !allActionsDone ? (
                <p className="muted" style={{ margin: 0 }}>
                  Mark all corrective tasks done, then confirm the fix held on
                  subsequent production.
                </p>
              ) : defect.verification?.effective != null ? (
                <p className="muted" style={{ margin: 0 }}>
                  Verification recorded. Status:{' '}
                  <strong>
                    {defect.verification.effective
                      ? 'effective — closed'
                      : 'ineffective — reopened'}
                  </strong>
                </p>
              ) : (
                <>
                  <p className="muted" style={{ marginTop: 0 }}>
                    Did the corrective actions stop recurrence? Check the next
                    batch or run before closing the loop.
                  </p>
                  <div className="form-grid">
                    <div className="field">
                      <label>Verified by</label>
                      <input
                        value={verifyForm.verifiedBy}
                        onChange={(e) =>
                          setVerifyForm((f) => ({
                            ...f,
                            verifiedBy: e.target.value,
                          }))
                        }
                        placeholder="QA / supervisor"
                      />
                    </div>
                    <div className="field full">
                      <label>Evidence notes</label>
                      <textarea
                        value={verifyForm.notes}
                        onChange={(e) =>
                          setVerifyForm((f) => ({
                            ...f,
                            notes: e.target.value,
                          }))
                        }
                        placeholder="e.g. Next 2 batches inspected — zero recurrence"
                      />
                    </div>
                  </div>
                  <div className="verify-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!canVerify || !verifyForm.verifiedBy.trim()}
                      onClick={() => submitVerify(true)}
                    >
                      <CheckCircle2 size={16} />
                      Fix held — close loop
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={!canVerify || !verifyForm.verifiedBy.trim()}
                      onClick={() => submitVerify(false)}
                    >
                      <XCircle size={16} />
                      Still recurring — reopen
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
