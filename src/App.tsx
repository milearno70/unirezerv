import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/useAuth'
import DocumentTitle from './components/DocumentTitle'
import PageLoader from './components/PageLoader'

const AppLayout = lazy(() => import('./components/layout/AppLayout'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Landing = lazy(() => import('./pages/Landing'))
const Reservations = lazy(() => import('./pages/Reservations'))
const NewReservation = lazy(() => import('./pages/NewReservation'))
const MyRequests = lazy(() => import('./pages/MyRequests'))
const Login = lazy(() => import('./pages/Login'))
const NotFound = lazy(() => import('./pages/NotFound'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminRequests = lazy(() => import('./pages/admin/AdminRequests'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const AdminPriority = lazy(() => import('./pages/admin/AdminPriority'))
const AdminReports = lazy(() => import('./pages/admin/AdminReports'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'))
const AdminHalls = lazy(() => import('./pages/admin/AdminHalls'))
const TaskBoard = lazy(() => import('./pages/TaskBoard'))
const CalendarPage = lazy(() => import('./pages/CalendarPage'))

function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: ReactNode
  adminOnly?: boolean
}) {
  const { user, authLoading } = useAuth()
  if (authLoading) return <PageLoader />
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
    <>
      <DocumentTitle />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute><AppLayout variant="user" /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/reservations/new" element={<NewReservation />} />
            <Route path="/my-requests" element={<MyRequests />} />
            <Route path="/tasks" element={<TaskBoard />} />
            <Route path="/calendar" element={<CalendarPage />} />
          </Route>

          <Route element={<ProtectedRoute adminOnly><AppLayout variant="admin" /></ProtectedRoute>}>
            <Route path="/admin/calendar" element={<CalendarPage />} />
            <Route path="/admin/tasks" element={<TaskBoard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/requests" element={<AdminRequests />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/priority" element={<AdminPriority />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/halls" element={<AdminHalls />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  )
}
