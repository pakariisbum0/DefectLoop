import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  PlusCircle,
  Repeat2,
  ClipboardList,
} from 'lucide-react'
import { useDefects } from '../context/DefectContext'

export default function Layout() {
  const { resetDemo } = useDefects()

  return (
    <div className="app-shell">
      <aside className="side-nav">
        <div className="brand">
          <div className="brand-mark">
            Defect<span>Loop</span>
          </div>
          <div className="brand-tag">Fix causes, not checklists</div>
        </div>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={18} />
            Loop board
          </NavLink>
          <NavLink to="/new" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <PlusCircle size={18} />
            Capture defect
          </NavLink>
          <NavLink to="/defects" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <ClipboardList size={18} />
            All defects
          </NavLink>
          <NavLink to="/repeats" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Repeat2 size={18} />
            Repeat report
          </NavLink>
        </nav>

        <div className="nav-footer">
          <p>
            Capture → root cause → corrective actions → verify effectiveness.
            If it comes back, the loop reopens.
          </p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetDemo}>
            Reset demo data
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
