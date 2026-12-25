import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useModalFocusTrap } from '../hooks/useModalFocusTrap'
import type { NotificationItem } from '../utils/notifications'
import StatusBadge from './StatusBadge'

interface NotificationsModalProps {
  items: NotificationItem[]
  error?: string | null
  loading?: boolean
  onClose: () => void
  onMarkRead?: (id: string) => void
}

const STATUS_KEYS = {
  Approved: 'statusApproved',
  Pending: 'statusPending',
  Rejected: 'statusRejected',
  Cancelled: 'statusCancelled',
} as const

export default function NotificationsModal({ items, error, loading = false, onClose, onMarkRead }: NotificationsModalProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDivElement>(null)
  useModalFocusTrap(dialogRef, onClose)

  return (
    <div
      className="fixed inset-0 z-50 bg-navy/60 flex items-center justify-center p-lg"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="notif-modal-title"
        tabIndex={-1}
        className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded w-full max-w-md p-lg flex flex-col gap-md"
      >
        <div className="flex items-center justify-between border-b border-border-subtle dark:border-border-dark pb-sm">
          <h2 id="notif-modal-title" className="font-title text-title-md text-navy dark:text-on-navy">
            {t('navNotifications')}
          </h2>
          <button
            type="button"
            aria-label={t('closeBtn')}
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded text-secondary-text dark:text-navy-muted"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="flex flex-col gap-sm text-body-sm text-navy dark:text-on-navy">
          {loading ? (
            <p role="status" className="text-secondary-text dark:text-navy-muted">
              {t('loading')}
            </p>
          ) : error ? (
            <p role="alert" className="text-primary dark:text-accent-cyan">
              {t(error)}
            </p>
          ) : items.length === 0 ? (
            <p className="text-secondary-text dark:text-navy-muted">{t('notificationsEmpty')}</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-sm rounded bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark"
              >
                {item.kind === 'system' ? (
                  <>
                    <p className="font-label text-label-lg">{item.title}</p>
                    <p className="text-secondary-text dark:text-navy-muted mt-xs">{item.message}</p>
                    <div className="flex items-center justify-between gap-sm mt-sm"><span className="text-xs text-secondary-text">{item.at ? new Date(item.at).toLocaleString() : ''}</span>{!item.readAt && onMarkRead && <button type="button" onClick={() => onMarkRead(item.id)} className="text-xs text-primary dark:text-accent-cyan hover:underline">Oxundu</button>}</div>
                  </>
                ) : <>
                {item.kind === 'pending' && (
                  <p className="font-label text-label-lg">{t('newPendingRequest', { id: item.id })}</p>
                )}
                {item.kind === 'status' && (
                  <p className="font-label text-label-lg">
                    {item.room} ({item.id})
                  </p>
                )}
                {item.kind === 'pending' && (
                  <p className="text-secondary-text dark:text-navy-muted">
                    {t('notificationApplicant', { name: item.applicant })} · {item.room}
                  </p>
                )}
                <div className="flex items-center gap-xs text-secondary-text dark:text-navy-muted">
                  <span>{t('statusPrefix')}: {t(STATUS_KEYS[item.status])} · {item.date}</span>
                  {item.kind === 'pending' && <StatusBadge status={item.status} />}
                </div>
                </>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
