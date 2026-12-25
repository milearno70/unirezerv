import { useCallback, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isMockApi, requestApi } from '../../api/client'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../hooks/useTheme'
import { LANGUAGES, type Lang } from '../../i18n'
import { useAuth } from '../../auth/useAuth'
import { listLog, listReservations } from '../../api/reservations'
import { queryKeys } from '../../api/queryKeys'
import NotificationsModal from '../NotificationsModal'
import SettingsModal from '../SettingsModal'
import { countUnreadNotifications, getNotificationItems } from '../../utils/notifications'
import { updateSettings } from '../../utils/settings'

type Variant = 'user' | 'admin'
type ModalKind = 'notifications' | 'settings'

const NOTIFICATION_SEEN_KEY = 'unirezerv_notif_seen_v1'
type ApiNotification = { id:string; title:string; message:string; createdAt:string; readAt:string|null }

interface NavItem {
  /** i18n açarı (src/i18n/locales/*.json) */
  labelKey: string
  /** Material Symbols ikon adı */
  icon: string
  to?: string
  action?: ModalKind
  /** Eyni səhifəyə bir neçə menyu elementi baxanda aktivliyi ayırmaq üçün (?tab=...) */
  tab?: string
  badge?: 'adminPending' | 'unreadNotifications'
}

const USER_NAV: NavItem[] = [
  { labelKey: 'navDashboard', icon: 'dashboard', to: '/dashboard' },
  { labelKey: 'navReservations', icon: 'calendar_add_on', to: '/reservations' },
  { labelKey: 'navCalendar', icon: 'calendar_month', to: '/calendar' },
  { labelKey: 'navRooms', icon: 'meeting_room', to: '/reservations', tab: 'rooms' },
  { labelKey: 'navEquipment', icon: 'devices', to: '/reservations', tab: 'equipment' },
  { labelKey: 'navMyRequests', icon: 'list_alt', to: '/my-requests' },
  { labelKey: 'navTasks', icon: 'task_alt', to: '/tasks' },
  { labelKey: 'navHistory', icon: 'history', to: '/my-requests', tab: 'history' },
  { labelKey: 'navNotifications', icon: 'notifications', action: 'notifications', badge: 'unreadNotifications' },
]

const ADMIN_NAV: NavItem[] = [
  { labelKey: 'navDashboard', icon: 'dashboard', to: '/admin' },
  { labelKey: 'navRequests', icon: 'assignment', to: '/admin/requests', badge: 'adminPending' },
  { labelKey: 'navCalendar', icon: 'calendar_month', to: '/admin/calendar' },
  { labelKey: 'navTasks', icon: 'task_alt', to: '/admin/tasks' },
  { labelKey: 'navRooms', icon: 'meeting_room', to: '/reservations', tab: 'rooms' },
  { labelKey: 'navManageHalls', icon: 'edit_location_alt', to: '/admin/halls' },
  { labelKey: 'navEquipment', icon: 'devices', to: '/reservations', tab: 'equipment' },
  { labelKey: 'navUsers', icon: 'group', to: '/admin/users' },
  { labelKey: 'navPriority', icon: 'low_priority', to: '/admin/priority' },
  { labelKey: 'navReports', icon: 'monitoring', to: '/admin/reports' },
  { labelKey: 'navNotifications', icon: 'notifications', action: 'notifications', badge: 'unreadNotifications' },
  { labelKey: 'navSettings', icon: 'settings', to: '/admin/settings' },
]

function readNotificationSeenAt(): string | null {
  try {
    const value = localStorage.getItem(NOTIFICATION_SEEN_KEY)
    return value && !Number.isNaN(Date.parse(value)) ? value : null
  } catch {
    return null
  }
}

// Stitch dizaynındakı Tailwind sinifləri (dəyişmədən)
const NAV_BASE =
  'flex items-center gap-sm px-md py-xs min-h-[44px] rounded font-label text-label-lg transition-colors'
const NAV_IDLE =
  'text-secondary-text dark:text-navy-muted hover:bg-hover-bg dark:hover:bg-navy-surface-soft hover:text-primary dark:hover:text-on-navy'
const NAV_ACTIVE = 'bg-blue-tint dark:bg-primary/20 text-primary dark:text-accent-cyan'

function BrandLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="8" fill="#C62828" />
      <rect x="7" y="8" width="18" height="16" rx="3" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M7 13H25" stroke="#FF6B6B" strokeWidth="2" />
      <rect x="11" y="16" width="4" height="4" rx="1" fill="#FF6B6B" />
    </svg>
  )
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <span className="material-symbols-outlined shrink-0" style={{ fontSize: size }} aria-hidden="true">
      {name}
    </span>
  )
}

export default function AppLayout({ variant }: { variant: Variant }) {
  const { t, i18n } = useTranslation()
  const { isDark, toggle } = useTheme()
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeModal, setActiveModal] = useState<ModalKind | null>(null)
  const [notificationSeenAt, setNotificationSeenAt] = useState(readNotificationSeenAt)
  const [notificationError, setNotificationError] = useState<string | null>(null)
  const { pathname, search } = useLocation()
  const reservationsQuery = useQuery({ queryKey: queryKeys.reservations, queryFn: listReservations })
  const logsQuery = useQuery({ queryKey: queryKeys.reservationLog, queryFn: listLog })
  const queryClient = useQueryClient()
  const serverNotificationsQuery = useQuery({ queryKey:['server-notifications'], queryFn:()=>isMockApi?Promise.resolve([] as ApiNotification[]):requestApi<ApiNotification[]>('/api/notifications'), enabled:!isMockApi })
  const markNotificationRead = useMutation({ mutationFn:(id:string)=>requestApi(`/api/notifications/${id}/read`,{method:'POST'}), onSuccess:()=>queryClient.invalidateQueries({queryKey:['server-notifications']}) })
  const adminPendingCount = reservationsQuery.data?.filter((reservation) => reservation.status === 'Pending').length ?? 0
  const closeModal = useCallback(() => {
    setActiveModal(null)
    setNotificationError(null)
  }, [])
  const openNotifications = useCallback(() => {
    try {
      const seenAt = new Date().toISOString()
      localStorage.setItem(NOTIFICATION_SEEN_KEY, seenAt)
      setNotificationSeenAt(seenAt)
      setNotificationError(null)
    } catch {
      setNotificationError('notificationStorageError')
    }
    setActiveModal('notifications')
  }, [])
  const openSettings = useCallback(() => setActiveModal('settings'), [])

  const isAdmin = variant === 'admin'
  if (!user) return null
  const isSuperadmin = user.role === 'superadmin'
  const hasPermission = (permission:string) => user.permissions?.includes('*') || user.permissions?.includes(permission)
  const canAccessTasks = hasPermission('tasks.read.all') || hasPermission('tasks.read.assigned') || hasPermission('tasks.manage') || hasPermission('tasks.update.assigned')
  const nav = (isAdmin ? ADMIN_NAV : USER_NAV).filter(item => {
    if (!isAdmin) return item.to !== '/tasks' || canAccessTasks
    if (isSuperadmin) return true
    if (item.to === '/admin') return true
    if (item.to === '/admin/requests') return hasPermission('reservations.approve')
    if (item.to === '/admin/reports') return hasPermission('reports.read') || hasPermission('reports.read.unit')
    if (item.to === '/admin/calendar') return hasPermission('calendar.read.all') || hasPermission('calendar.read.unit')
    if (item.to === '/admin/tasks') return canAccessTasks
    if (item.action === 'notifications') return true
    return false
  })
  const notificationItems = isMockApi
    ? getNotificationItems(user, isAdmin, reservationsQuery.data ?? [], logsQuery.data ?? [])
    : (serverNotificationsQuery.data ?? []).map(item => ({ id:item.id, room:'', applicant:'', date:'', kind:'system' as const, status:'Pending' as const, title:item.title, message:item.message, at:item.createdAt, readAt:item.readAt }))
  const unreadNotificationCount = countUnreadNotifications(notificationItems, notificationSeenAt)
  const notificationQueryError = reservationsQuery.error ?? logsQuery.error ?? serverNotificationsQuery.error

  const isActive = (item: NavItem) => {
    if (!item.to || pathname !== item.to) return false
    const tab = new URLSearchParams(search).get('tab')
    return item.tab ? tab === item.tab : !tab || !nav.some((n) => n.to === item.to && n.tab === tab)
  }

  const activeItem = nav.find(isActive)
  const closeSidebar = () => setSidebarOpen(false)
  const openModal = (kind: ModalKind) => {
    if (kind === 'notifications') openNotifications()
    else openSettings()
    closeSidebar()
  }

  return (
    <div className="min-h-screen flex bg-surface-light dark:bg-navy">
      {/* Mobil sidebar arxa fonu */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-navy/60 lg:hidden" onClick={closeSidebar} />
      )}

      {/* SOL SIDEBAR (250px) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[250px] shrink-0 min-h-screen overflow-y-auto bg-surface dark:bg-navy-elevated border-r border-border-subtle dark:border-border-dark flex flex-col justify-between lg:translate-x-0 transition-transform duration-surface-enter ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col">
          {/* Brend */}
          <div className="h-16 px-lg border-b border-border-subtle dark:border-border-dark flex items-center justify-between gap-sm">
            <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-sm min-w-0">
              <BrandLogo />
              <span className="font-title text-title-lg text-navy dark:text-on-navy truncate">UniRezerv</span>
            </Link>
            {isAdmin ? (
              <span className="font-mono text-mono-sm bg-navy text-on-navy dark:bg-primary px-sm py-xs rounded-sm shrink-0">
                Admin
              </span>
            ) : (
              <button
                type="button"
                aria-label={t('closeMenu')}
                onClick={closeSidebar}
                className="lg:hidden p-xs rounded-sm text-secondary-text dark:text-navy-muted hover:text-navy dark:hover:text-on-navy shrink-0"
              >
                <Icon name="close" />
              </button>
            )}
          </div>

          {/* Əsas naviqasiya */}
          <nav aria-label={t(isAdmin ? 'adminMenu' : 'mainMenu')} className="p-md flex flex-col gap-xs">
            {nav.map((item) => {
              const active = isActive(item)
              const badgeCount =
                item.badge === 'adminPending'
                  ? adminPendingCount
                  : item.badge === 'unreadNotifications'
                    ? unreadNotificationCount
                    : 0
              const showBadge = badgeCount > 0
              const className = `${NAV_BASE} ${active ? NAV_ACTIVE : NAV_IDLE} ${
                showBadge ? 'justify-between' : ''
              }`
              const contents = (
                <>
                  <span className="flex items-center gap-sm min-w-0">
                    <Icon name={item.icon} />
                    <span className="min-w-0 leading-snug">{t(item.labelKey)}</span>
                  </span>
                  {showBadge && (
                    <span className="font-mono text-mono-sm bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan px-sm py-xs rounded-full tabular-nums shrink-0">
                      {badgeCount}
                    </span>
                  )}
                </>
              )
              const action = item.action
              if (action) {
                return (
                  <button
                    key={item.labelKey}
                    type="button"
                    onClick={() => openModal(action)}
                    className={`${className} w-full text-left`}
                  >
                    {contents}
                  </button>
                )
              }
              const to = item.tab ? `${item.to}?tab=${item.tab}` : item.to
              return (
                <Link
                  key={item.labelKey + to}
                  to={to ?? '#'}
                  onClick={closeSidebar}
                  aria-current={active ? 'page' : undefined}
                  className={className}
                >
                  {contents}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Sidebar-ın aşağı hissəsi */}
        <div className="p-md border-t border-border-subtle dark:border-border-dark flex flex-col gap-xs">
          <div className="flex items-center gap-sm px-sm py-sm rounded bg-surface-light dark:bg-navy">
            <div
              className={`w-9 h-9 rounded-full ${
                isAdmin ? 'bg-navy dark:bg-primary text-on-navy' : 'bg-primary text-on-primary'
              } flex items-center justify-center font-label text-label-lg shrink-0`}
            >
              {user.initials}
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-lg text-navy dark:text-on-navy truncate">{user.name}</p>
              <p className="font-body text-body-sm text-secondary-text dark:text-navy-muted truncate">
                {t(`role_${user.role}`)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              try {
                toggle()
              } catch {
                window.alert(t('settingsStorageError'))
              }
            }}
            className={`${NAV_BASE} ${NAV_IDLE} justify-between w-full text-left`}
          >
            <span className="flex items-center gap-sm min-w-0">
              <Icon name="dark_mode" />
              <span className="min-w-0 leading-snug">{t('themeToggle')}</span>
            </span>
            <span className="font-mono text-mono-sm text-primary dark:text-accent-cyan shrink-0">
              {isDark ? t('themeDark') : t('themeLight')}
            </span>
          </button>

          {!isAdmin && (
            <button
              type="button"
              onClick={openSettings}
              className={`${NAV_BASE} ${NAV_IDLE} w-full text-left`}
            >
              <Icon name="settings" />
              <span className="min-w-0 leading-snug">{t('navSettings')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              const error = await logout()
              if (error) window.alert(t(error))
              window.location.replace('/')
            }}
            className={`${NAV_BASE} ${NAV_IDLE} w-full text-left`}
          >
            <Icon name="logout" />
            <span className="min-w-0 leading-snug">{t('navLogout')}</span>
          </button>
        </div>
      </aside>

      {/* ƏSAS HİSSƏ */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* YUXARI PANEL */}
        <header className="sticky top-0 z-30 min-h-[64px] bg-surface dark:bg-navy-elevated border-b border-border-subtle dark:border-border-dark px-md sm:px-lg py-xs flex items-center justify-between gap-sm sm:gap-md">
          <div className="flex items-center gap-sm sm:gap-md min-w-0">
            <button
              type="button"
              aria-label={t('openMenu')}
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy shrink-0"
            >
              <Icon name="menu" />
            </button>
            <nav aria-label={t('breadcrumb')} className="flex items-center gap-xs text-body-sm min-w-0">
              <span className="text-secondary-text dark:text-navy-muted shrink-0">
                {isAdmin ? 'UniRezerv Admin' : 'UniRezerv'}
              </span>
              <span className="text-secondary-text dark:text-navy-muted shrink-0">/</span>
              <span className="font-label text-label-lg text-navy dark:text-on-navy truncate">
                {activeItem ? t(activeItem.labelKey) : ''}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-sm shrink-0">
            {!isAdmin && (
              <div className="hidden md:block relative w-56">
                <span
                  className="material-symbols-outlined text-[18px] text-secondary-text dark:text-navy-muted absolute left-md top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  placeholder={t('searchPlaceholder')}
                  className="h-10 w-full pl-10 pr-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy placeholder:text-secondary-text focus:border-primary focus:ring-0"
                />
              </div>
            )}

            <select
              aria-label={t('languageLabel')}
              value={i18n.language}
              onChange={(event) => {
                const language = event.target.value as Lang
                try {
                  updateSettings({ language })
                  void i18n.changeLanguage(language)
                } catch {
                  window.alert(t('settingsStorageError'))
                }
              }}
              className="h-10 px-sm !pr-sm appearance-none bg-none text-center cursor-pointer rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy font-label text-label-sm text-navy dark:text-on-navy focus:border-primary focus:ring-0"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </select>

            {isSuperadmin && (
              <Link
                to={isAdmin ? '/dashboard' : '/admin'}
                className="hidden sm:inline-flex items-center gap-xs px-md min-h-[44px] rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-label-lg text-navy dark:text-on-navy hover:border-primary hover:bg-hover-bg transition-colors"
              >
                <span className="text-primary dark:text-accent-cyan">
                  <Icon name={isAdmin ? 'person' : 'admin_panel_settings'} size={18} />
                </span>
                <span>{t(isAdmin ? 'switchToUser' : 'switchToAdmin')}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={openNotifications}
              aria-label={t('navNotifications')}
              className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded border border-border-subtle dark:border-border-dark bg-surface dark:bg-navy text-navy dark:text-on-navy hover:border-primary transition-colors"
            >
                <Icon name="notifications" />
                {unreadNotificationCount > 0 && (
                  <span aria-hidden="true" className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-accent-cyan" />
                )}
            </button>

            <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-lg shrink-0">
              {user.initials}
            </div>
          </div>
        </header>

        {/* SƏHİFƏ MƏZMUNU: burada hər səhifə göstərilir */}
        <main className="flex-1 p-md sm:p-lg md:p-xl max-w-[1440px] w-full mx-auto flex flex-col gap-xl">
          {notificationQueryError && (
            <p role="alert" className="font-body text-body-sm text-primary dark:text-accent-cyan">
              {t('dataLoadError')}
            </p>
          )}
          <Outlet />
        </main>
      </div>
      {activeModal === 'notifications' && (
        <NotificationsModal
          items={notificationItems}
          error={notificationError ?? (notificationQueryError ? 'dataLoadError' : null)}
          loading={reservationsQuery.isPending || logsQuery.isPending}
          onClose={closeModal}
          onMarkRead={(id) => markNotificationRead.mutate(id)}
        />
      )}
      {activeModal === 'settings' && <SettingsModal user={user} onClose={closeModal} />}
    </div>
  )
}
