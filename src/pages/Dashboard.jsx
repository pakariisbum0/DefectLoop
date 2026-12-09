import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, RefreshCw, Timer } from 'lucide-react'
import { useDefects, getOpenLoops, getRepeatGroups } from '../context/DefectContext'
import DefectRow from '../components/DefectRow'

export default function Dashboard() {
  const { defects } = useDefects()
  const open = getOpenLoops(defects)
  const verifying = defects.filter((d) => d.status === 'verifying')
  const closed = defects.filter((d) => d.status === 'closed')
  const repeats = getRepeatGroups(defects)
  const reopened = defects.filter((d) => d.status === 'reopened')
  const overdueActions = defects.flatMap((d) =>
    (d.correctiveActions || [])
      .filter((a) => a.status !== 'done' && new Date(a.dueDate) < new Date())
      .map((a) => ({ ...a, defectId: d.id, defectTitle: d.title })),
  )

  const priority = [...open].sort((a, b) => {
    const sev = { critical: 0, major: 1, minor: 2, cosmetic: 3 }
    return (sev[a.severity] ?? 9) - (sev[b.severity] ?? 9)
  })

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Loop board</h1>
          <p>
            Track whether the underlying cause was fixed — not just whether a
            ticket was filed.
          </p>
        </div>
        <Link to="/new" className="btn btn-primary">
          Capture defect
        </Link>
      </header>

      <div className="stat-row">
        <div className="stat">
          <div className="stat-label">Open loops</div>
          <div className="stat-value">{open.length}</div>
          <div className="stat-hint">Still awaiting verified fix</div>
        </div>
        <div className="stat">
          <div className="stat-label">Awaiting verify</div>
          <div className="stat-value">{verifying.length}</div>
          <div className="stat-hint">Actions done — prove it held</div>
        </div>
        <div className="stat">
          <div className="stat-label">Repeat patterns</div>
          <div className="stat-value">{repeats.length}</div>
          <div className="stat-hint">Same type × machine ≥ 2</div>
        </div>
        <div className="stat">
          <div className="stat-label">Closed verified</div>
          <div className="stat-value">{closed.length}</div>
          <div className="stat-hint">Effectiveness confirmed</div>
        </div>
      </div>

      {reopened.length > 0 && (
        <div className="alert-banner">
          <AlertTriangle size={20} />
          <div>
            <strong>{reopened.length} loop{reopened.length > 1 ? 's' : ''} reopened</strong>
            {' — '}verification failed or the defect returned. Corrective actions
            were incomplete.
          </div>
        </div>
      )}

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Active loops</h2>
            <Link to="/defects" className="btn btn-ghost btn-sm">
              View all
            </Link>
          </div>
          <div className="defect-list">
            {priority.length === 0 ? (
              <div className="empty">
                <CheckCircle2 size={28} style={{ marginBottom: 8 }} />
                <div>No open loops. Nice floor.</div>
              </div>
            ) : (
              priority.slice(0, 6).map((d, i) => (
                <DefectRow key={d.id} defect={d} style={{ animationDelay: `${i * 0.04}s` }} />
              ))
            )}
          </div>
        </section>

        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <h2>Overdue actions</h2>
              <Timer size={18} />
            </div>
            <div className="panel-body">
              {overdueActions.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  No overdue corrective tasks.
                </p>
              ) : (
                <div className="stack">
                  {overdueActions.slice(0, 4).map((a) => (
                    <Link key={a.id} to={`/defects/${a.defectId}`} className="action-item">
                      <span />
                      <div>
                        <div className="action-title">{a.title}</div>
                        <div className="muted">
                          {a.defectId} · {a.assignee}
                        </div>
                      </div>
                      <span className="badge sev-major">overdue</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Repeat signals</h2>
              <RefreshCw size={18} />
            </div>
            <div className="panel-body">
              {repeats.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  No repeat defect patterns yet.
                </p>
              ) : (
                <div className="stack">
                  {repeats.slice(0, 3).map((g) => (
                    <Link key={g.key} to="/repeats" className="action-item">
                      <span />
                      <div>
                        <div className="action-title">{g.defectType}</div>
                        <div className="muted">
                          {g.machineId} · {g.defects.length} occurrences
                          {g.failedVerification > 0
                            ? ` · ${g.failedVerification} failed verify`
                            : ''}
                        </div>
                      </div>
                      <span className="badge sev-critical">{g.defects.length}×</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
