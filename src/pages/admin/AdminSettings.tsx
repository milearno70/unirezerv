import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import AsyncState from '../../components/AsyncState'
import { queryKeys } from '../../api/queryKeys'
import { listRooms } from '../../api/rooms'

const NOTIFICATION_RULES = [
  { icon: 'mark_email_unread', title: 'adminNotifyNewTitle', description: 'adminNotifyNewDescription' },
  { icon: 'rule', title: 'adminNotifyDecisionTitle', description: 'adminNotifyDecisionDescription' },
  { icon: 'warning', title: 'adminNotifyConflictTitle', description: 'adminNotifyConflictDescription' },
]

export default function AdminSettings() {
  const { t } = useTranslation()
  const roomsQuery = useQuery({ queryKey: queryKeys.rooms, queryFn: listRooms })
  if (roomsQuery.isPending) return <AsyncState loading />
  if (roomsQuery.isError) return <AsyncState loading={false} error={roomsQuery.error} />
  const rooms = roomsQuery.data

  return (
    <>
      <AdminPageHeader titleKey="adminSettingsHeading" subtitleKey="adminSettingsSubtitle" />

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
        <div className="p-lg border-b border-border-subtle dark:border-border-dark">
          <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('adminSettingsRoomsTitle')}</h2>
          <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">{t('adminSettingsHoursTitle')}</p>
        </div>
        <div className="divide-y divide-border-light dark:divide-border-dark">
          {rooms.map((room) => (
            <div key={room.id} className="p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <div>
                <h3 className="font-label text-label-lg text-navy dark:text-on-navy">{room.name}</h3>
                <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">{t(room.locationKey)}</p>
              </div>
              <div className="sm:text-right">
                <p className="font-mono text-mono-sm text-navy dark:text-on-navy">{t('adminSettingsHoursRange')}</p>
                <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">
                  {t('scheduleCapacity', { count: room.capacity })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
        <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('adminSettingsNotificationTitle')}</h2>
        <ul className="divide-y divide-border-light dark:divide-border-dark">
          {NOTIFICATION_RULES.map((rule) => (
            <li key={rule.title} className="py-md first:pt-0 last:pb-0 flex items-start gap-md">
              <span className="material-symbols-outlined text-[20px] text-primary dark:text-accent-cyan" aria-hidden="true">
                {rule.icon}
              </span>
              <div>
                <h3 className="font-label text-label-lg text-navy dark:text-on-navy">{t(rule.title)}</h3>
                <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">{t(rule.description)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-blue-tint dark:bg-primary/15 border border-primary/30 rounded p-lg flex items-start gap-md">
        <span className="material-symbols-outlined text-[22px] text-primary dark:text-accent-cyan" aria-hidden="true">
          dns
        </span>
        <div>
          <h2 className="font-title text-title-md text-navy dark:text-on-navy">{t('adminServerTitle')}</h2>
          <p className="mt-xs text-body-sm text-navy dark:text-on-navy">{t('adminServerDescription')}</p>
        </div>
      </section>
    </>
  )
}
