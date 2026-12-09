import { LOOP_STAGES } from '../data/seed'

const STATUS_LABELS = {
  open: 'Captured',
  investigating: 'Root cause',
  correcting: 'Correcting',
  verifying: 'Verifying',
  closed: 'Closed',
  reopened: 'Reopened',
}

export function SeverityBadge({ severity }) {
  return (
    <span className={`badge sev-${severity}`}>{severity}</span>
  )
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge status-${status}`}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}

export function LoopProgress({ status }) {
  const order = LOOP_STAGES.map((s) => s.id)
  let currentIdx = order.indexOf(status === 'reopened' ? 'open' : status)
  if (currentIdx < 0) currentIdx = 0
  const failed = status === 'reopened'

  return (
    <div className="loop-track" aria-label="Corrective action loop progress">
      {LOOP_STAGES.map((stage, i) => {
        let cls = 'loop-stage'
        if (status === 'closed' || i < currentIdx) cls += ' done'
        else if (i === currentIdx) cls += failed && i === 0 ? ' failed current' : ' current'
        if (failed && i === 0) cls += ' failed'
        return (
          <div key={stage.id} className={cls}>
            {stage.label}
          </div>
        )
      })}
    </div>
  )
}
