import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import StatusBadge from './StatusBadge'
import type { Reservation } from '../types/reservation'

interface RequestDetailsModalProps {
  request: Reservation | null
  onClose: () => void
}

export default function RequestDetailsModal({ request, onClose }: RequestDetailsModalProps) {
  const { t } = useTranslation()

  useEffect(() => {
    if (!request) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [request, onClose])

  if (!request) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-navy/60 flex items-center justify-center p-lg"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded w-full max-w-md p-lg flex flex-col gap-md"
      >
        <div className="flex items-center justify-between border-b border-border-subtle dark:border-border-dark pb-sm">
          <h2 id="modal-title" className="font-title text-title-md text-navy dark:text-on-navy">
            {request.room} ({request.id})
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
          <p>
            <strong>{t('dateTimeLbl')}:</strong> {request.date} · {request.time}
          </p>
          <div className="flex items-center gap-xs">
            <strong>{t('statusLbl')}:</strong>
            <StatusBadge status={request.status} />
          </div>
          <p>
            <strong>{t('purposeLbl')}:</strong> {request.purpose || '—'}
          </p>
          <p>
            <strong>{t('notesLbl')}:</strong> {request.notes || '—'}
          </p>
        </div>
        <div className="pt-sm border-t border-border-light dark:border-border-dark flex justify-end">
          <Link
            to="/dashboard"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[44px] px-md rounded bg-primary text-on-primary font-label text-label-lg"
          >
            {t('backToDashboard')}
          </Link>
        </div>
      </div>
    </div>
  )
}
