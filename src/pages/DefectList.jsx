import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDefects } from '../context/DefectContext'
import DefectRow from '../components/DefectRow'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open loops' },
  { id: 'verifying', label: 'Verifying' },
  { id: 'closed', label: 'Closed' },
  { id: 'reopened', label: 'Reopened' },
]

export default function DefectList() {
  const { defects } = useDefects()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')

  const list = useMemo(() => {
    let rows = [...defects]
    if (filter === 'open') {
      rows = rows.filter((d) => d.status !== 'closed')
    } else if (filter !== 'all') {
      rows = rows.filter((d) => d.status === filter)
    }
    if (q.trim()) {
      const needle = q.toLowerCase()
      rows = rows.filter(
        (d) =>
          d.title.toLowerCase().includes(needle) ||
          d.id.toLowerCase().includes(needle) ||
          d.defectType.toLowerCase().includes(needle) ||
          d.batchId.toLowerCase().includes(needle) ||
          d.machineId.toLowerCase().includes(needle),
      )
    }
    return rows.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }, [defects, filter, q])

  return (
    <>
      <header className="page-header">
        <div>
          <h1>All defects</h1>
          <p>Every captured defect and where it sits in the corrective loop.</p>
        </div>
        <Link to="/new" className="btn btn-primary">
          Capture defect
        </Link>
      </header>

      <div className="panel">
        <div className="panel-head" style={{ flexWrap: 'wrap' }}>
          <div className="split-actions">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${filter === f.id ? 'btn-steel' : 'btn-ghost'}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search id, type, batch…"
            style={{
              border: '1px solid var(--line-strong)',
              borderRadius: 8,
              padding: '0.45rem 0.7rem',
              minWidth: 200,
              background: '#fff',
            }}
          />
        </div>
        <div className="defect-list">
          {list.length === 0 ? (
            <div className="empty">No defects match this filter.</div>
          ) : (
            list.map((d, i) => (
              <DefectRow key={d.id} defect={d} style={{ animationDelay: `${i * 0.03}s` }} />
            ))
          )}
        </div>
      </div>
    </>
  )
}
