import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { AlertTriangle } from 'lucide-react'
import { MACHINES } from '../data/seed'
import { useDefects, getRepeatGroups } from '../context/DefectContext'
import { SeverityBadge, StatusBadge } from '../components/Badges'

export default function RepeatReport() {
  const { defects } = useDefects()
  const groups = getRepeatGroups(defects)

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Repeat-defect report</h1>
          <p>
            Same defect type on the same machine means the loop never truly
            closed — or the fix didn&apos;t stick.
          </p>
        </div>
      </header>

      {groups.length === 0 ? (
        <div className="panel">
          <div className="empty">
            No repeat patterns yet. Repeats appear when the same defect type
            hits the same machine twice or more.
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="panel-head">
            <h2>{groups.length} pattern{groups.length > 1 ? 's' : ''} detected</h2>
          </div>
          {groups.map((g, i) => {
            const machine = MACHINES.find((m) => m.id === g.machineId)
            return (
              <article
                key={g.key}
                className="repeat-card"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="repeat-head">
                  <div>
                    <h3>{g.defectType}</h3>
                    <div className="muted" style={{ marginTop: 4 }}>
                      {machine ? `${machine.name} · ${machine.line}` : g.machineId}
                    </div>
                  </div>
                  <div className="split-actions">
                    <span className="badge sev-critical">{g.defects.length}× seen</span>
                    {g.openCount > 0 && (
                      <span className="badge status-reopened">
                        {g.openCount} still open
                      </span>
                    )}
                    {g.failedVerification > 0 && (
                      <span className="badge sev-major">
                        verify failed
                      </span>
                    )}
                  </div>
                </div>

                {g.failedVerification > 0 && (
                  <div className="alert-banner warn" style={{ marginBottom: '0.75rem' }}>
                    <AlertTriangle size={18} />
                    <div>
                      At least one prior fix was marked ineffective. Treat the
                      current loop as incomplete until verification holds across
                      subsequent batches.
                    </div>
                  </div>
                )}

                <div className="timeline">
                  {g.defects.map((d) => (
                    <Link key={d.id} to={`/defects/${d.id}`}>
                      <span>
                        <strong>{d.id}</strong>
                        {' · '}
                        {d.title}
                        {' · '}
                        Batch {d.batchId}
                      </span>
                      <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <SeverityBadge severity={d.severity} />
                        <StatusBadge status={d.status} />
                        <span className="muted">
                          {format(new Date(d.createdAt), 'MMM d')}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
