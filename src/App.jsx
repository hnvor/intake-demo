import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Interview from './pages/Interview.jsx'
import Brief from './pages/Brief.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/interview/:id" element={<Interview />} />
      <Route path="/brief/:id" element={<Brief />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
