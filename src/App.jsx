import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Interview from './pages/Interview.jsx'
import ClientInterview from './pages/ClientInterview.jsx'
import Brief from './pages/Brief.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/interview/:id" element={<Interview />} />
      <Route path="/i/:id" element={<ClientInterview />} />
      <Route path="/brief/:id" element={<Brief />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
