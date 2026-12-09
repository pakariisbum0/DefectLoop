import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DefectProvider } from './context/DefectContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import NewDefect from './pages/NewDefect'
import DefectList from './pages/DefectList'
import DefectDetail from './pages/DefectDetail'
import RepeatReport from './pages/RepeatReport'

export default function App() {
  return (
    <DefectProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="new" element={<NewDefect />} />
            <Route path="defects" element={<DefectList />} />
            <Route path="defects/:id" element={<DefectDetail />} />
            <Route path="repeats" element={<RepeatReport />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DefectProvider>
  )
}
