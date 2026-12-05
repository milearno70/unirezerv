import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/useAuth'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Placeholder from './pages/Placeholder'
import Landing from './pages/Landing'
import Reservations from './pages/Reservations'
import NewReservation from './pages/NewReservation'
import MyRequests from './pages/MyRequests'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminRequests from './pages/admin/AdminRequests'

function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: ReactNode
  adminOnly?: boolean
}) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'superadmin') return <Navigate to="/dashboard" replace />
  return children
}

/**
 * Stitch ekranları -> marşrutlar
 *  unirezerv_universitet_resurs_i_dar_etm_si -> /            (landing)
 *  unirezerv_i_stifad_i_paneli               -> /dashboard
 *  unirezerv_rezervasiya                     -> /reservations
 *  unirezerv_yeni_rezervasiya                -> /reservations/new
 *  unirezerv_m_nim_sor_ular_m                -> /my-requests
 *  unirezerv_admin_paneli                    -> /admin
 *  unirezerv_sor_ular_n_i_dar_etm_si         -> /admin/requests
 */
export default function App() {
  return (
    <Routes>
      {/* Landing: öz layout-u olacaq, AppLayout-dan kənardadır */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      {/* İstifadəçi hissəsi */}
      <Route element={<ProtectedRoute><AppLayout variant="user" /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reservations" element={<Reservations />} />
        <Route path="/reservations/new" element={<NewReservation />} />
        <Route path="/my-requests" element={<MyRequests />} />
        <Route path="/notifications" element={<Placeholder title="Notifications" source="(dizaynda ayrıca ekran yoxdur)" />} />
        <Route path="/settings" element={<Placeholder title="Settings" source="(dizaynda ayrıca ekran yoxdur)" />} />
      </Route>

      {/* Admin hissəsi */}
      <Route element={<ProtectedRoute adminOnly><AppLayout variant="admin" /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/requests" element={<AdminRequests />} />
        <Route path="/admin/users" element={<Placeholder title="Users" source="(dizaynda ayrıca ekran yoxdur)" />} />
        <Route path="/admin/priority" element={<Placeholder title="Priority system" source="(dizaynda ayrıca ekran yoxdur)" />} />
        <Route path="/admin/reports" element={<Placeholder title="Reports" source="(dizaynda ayrıca ekran yoxdur)" />} />
        <Route path="/admin/settings" element={<Placeholder title="Settings" source="(dizaynda ayrıca ekran yoxdur)" />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
