import { useTranslation } from 'react-i18next'
import type { ReservationStatus } from '../types/reservation'

const STATUS_PRESENTATION: Record<ReservationStatus, { labelKey: string; className: string }> = {
  Approved: {
    labelKey: 'statusApproved',
    className: 'bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan',
  },
  Pending: {
    labelKey: 'statusPending',
    className: 'bg-cyan-tint dark:bg-accent-cyan/15 text-navy dark:text-accent-cyan',
  },
  Rejected: {
    labelKey: 'statusRejected',
    className: 'bg-navy dark:bg-navy-surface-soft text-on-navy',
  },
  Cancelled: {
    labelKey: 'statusCancelled',
    className:
      'bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark text-secondary-text dark:text-navy-muted',
  },
}

export default function StatusBadge({
  status,
  variant = 'badge',
}: {
  status: ReservationStatus
  variant?: 'badge' | 'plain'
}) {
  const { t } = useTranslation()
  const presentation = STATUS_PRESENTATION[status]

  if (variant === 'plain') return <span>{t(presentation.labelKey)}</span>

  return (
    <span
      className={`inline-flex font-label text-label-sm px-sm py-xs rounded-full whitespace-nowrap ${presentation.className}`}
    >
      {t(presentation.labelKey)}
    </span>
  )
}
