import { Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Pending from './pages/Pending'
import Sales from './pages/Sales'
import Progress from './pages/Progress'
import Daily from './pages/Daily'
import Decision from './pages/Decision'
import Agent from './pages/Agent'
import Knowledge from './pages/Knowledge'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="pending" element={<Pending />} />
        <Route path="sales" element={<Sales />} />
        <Route path="progress" element={<Progress />} />
        <Route path="daily" element={<Daily />} />
        <Route path="decision" element={<Decision />} />
        <Route path="agent" element={<Agent />} />
        <Route path="knowledge" element={<Knowledge />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
