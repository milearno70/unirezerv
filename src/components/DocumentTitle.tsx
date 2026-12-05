import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'

const TITLE_KEYS: Record<string, string> = {
  '/': 'pageTitleHome',
  '/login': 'pageTitleLogin',
  '/dashboard': 'pageTitleDashboard',
  '/reservations': 'pageTitleReservations',
  '/reservations/new': 'pageTitleNewReservation',
  '/my-requests': 'pageTitleMyRequests',
  '/admin': 'pageTitleAdminDashboard',
  '/admin/requests': 'pageTitleAdminRequests',
  '/admin/users': 'pageTitleAdminUsers',
  '/admin/priority': 'pageTitleAdminPriority',
  '/admin/reports': 'pageTitleAdminReports',
  '/admin/settings': 'pageTitleAdminSettings',
}

export default function DocumentTitle() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const titleKey = TITLE_KEYS[pathname] ?? 'pageTitleNotFound'

  useEffect(() => {
    document.title = `UniRezerv · ${t(titleKey)}`
  }, [t, titleKey])

  return null
}
