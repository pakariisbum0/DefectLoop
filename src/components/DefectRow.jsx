import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { MACHINES } from '../data/seed'
import { SeverityBadge, StatusBadge } from './Badges'

export default function DefectRow({ defect, style }) {
  const machine = MACHINES.find((m) => m.id === defect.machineId)

  return (
    <Link to={`/defects/${defect.id}`} className="defect-row" style={style}>
      <div className="defect-row-main">
        <span className="defect-id">{defect.id}</span>
        <span className="defect-title">{defect.title}</span>
        <div className="defect-meta">
          <span>{defect.defectType}</span>
          <span>{machine ? machine.name : defect.machineId}</span>
          <span>Batch {defect.batchId}</span>
          <span>
            {formatDistanceToNow(new Date(defect.createdAt), { addSuffix: true })}
          </span>
        </div>
      </div>
      <div className="defect-side">
        <SeverityBadge severity={defect.severity} />
        <StatusBadge status={defect.status} />
      </div>
    </Link>
  )
}
