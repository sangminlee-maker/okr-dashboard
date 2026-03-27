import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import OKRList from './pages/OKRList'
import OKRTasks from './pages/OKRTasks'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/okr-list" replace />} />
        <Route path="okr-list" element={<OKRList />} />
        <Route path="okr-tasks" element={<OKRTasks />} />
      </Route>
    </Routes>
  )
}

export default App
