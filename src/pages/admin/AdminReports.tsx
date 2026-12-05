import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import AsyncState from '../../components/AsyncState'
import StatusBadge from '../../components/StatusBadge'
import { listLog, listReservations } from '../../api/reservations'
import { queryKeys } from '../../api/queryKeys'
import { listRooms } from '../../api/rooms'
import type { Reservation, ReservationActionLog, ReservationStatus } from '../../types/reservation'
import { findConflicts } from '../../utils/conflicts'

const REPORT_STATUSES: ReservationStatus[] = ['Approved', 'Pending', 'Rejected', 'Cancelled']
const STATUS_BAR_CLASSES: Record<ReservationStatus, string> = {
  Approved: 'bg-primary',
  Pending: 'bg-accent-cyan',
  Rejected: 'bg-secondary-text',
  Cancelled: 'bg-border-subtle dark:bg-border-dark',
}

function getTimeHours(time: string): number {
  const match = /^(\d{2}):(\d{2})\s+–\s+(\d{2}):(\d{2})$/.exec(time)
  if (!match) return 0
  const start = Number(match[1]) * 60 + Number(match[2])
  const end = Number(match[3]) * 60 + Number(match[4])
  return end > start ? (end - start) / 60 : 0
}

function getConflictCount(reservations: Reservation[]): number {
  const conflicts = new Set<string>()
  for (const reservation of reservations) {
    if (reservation.status !== 'Approved' && reservation.status !== 'Pending') continue
    const [start = '', end = ''] = reservation.time.split(' – ')
    const overlapping = findConflicts(
      reservation.room,
      reservation.date,
      start,
      end,
      reservations.filter((item) => item.id !== reservation.id),
    )
    for (const other of overlapping) {
      conflicts.add([reservation.id, other.id].sort().join('|'))
    }
  }
  return conflicts.size
}

function getAverageApprovalHours(
  reservations: Reservation[],
  logs: ReservationActionLog[],
): number | null {
  const durations: number[] = []
  for (const reservation of reservations) {
    if (reservation.status !== 'Approved') continue
    const submitted = logs.find(
      (entry) => entry.reservationId === reservation.id && entry.action === 'Submitted',
    )
    const approved = logs.find(
      (entry) => entry.reservationId === reservation.id && entry.action === 'Approved',
    )
    if (!submitted || !approved) continue
    const elapsed = Date.parse(approved.at) - Date.parse(submitted.at)
    if (Number.isFinite(elapsed) && elapsed >= 0) durations.push(elapsed / 3_600_000)
  }
  return durations.length ? durations.reduce((sum, duration) => sum + duration, 0) / durations.length : null
}

function escapeCsvValue(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

export default function AdminReports() {
  const { t, i18n } = useTranslation()
  const reservationsQuery = useQuery({ queryKey: queryKeys.reservations, queryFn: listReservations })
  const logsQuery = useQuery({ queryKey: queryKeys.reservationLog, queryFn: listLog })
  const roomsQuery = useQuery({ queryKey: queryKeys.rooms, queryFn: listRooms })
  if (reservationsQuery.isPending || logsQuery.isPending || roomsQuery.isPending) return <AsyncState loading />
  const queryError = reservationsQuery.error ?? logsQuery.error ?? roomsQuery.error
  if (queryError) return <AsyncState loading={false} error={queryError} />
  if (
    reservationsQuery.data === undefined ||
    logsQuery.data === undefined ||
    roomsQuery.data === undefined
  ) {
    return <AsyncState loading={false} error />
  }
  const reservations = reservationsQuery.data
  const logs = logsQuery.data
  const rooms = roomsQuery.data
  const approved = reservations.filter((reservation) => reservation.status === 'Approved')
  const conflictCount = getConflictCount(reservations)
  const averageApprovalHours = getAverageApprovalHours(reservations, logs)
  const totalBookingHours = approved.reduce((sum, reservation) => sum + getTimeHours(reservation.time), 0)
  const statusCounts = REPORT_STATUSES.map((status) => ({
    status,
    count: reservations.filter((reservation) => reservation.status === status).length,
  }))
  const roomHours = rooms.map((room) => {
    const roomReservations = approved.filter((reservation) => reservation.room === room.name)
    return {
      room,
      bookingCount: roomReservations.length,
      hours: roomReservations.reduce((sum, reservation) => sum + getTimeHours(reservation.time), 0),
    }
  })
  const numberFormat = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 })

  const downloadCsv = () => {
    const rows = [
      [t('reportRoom'), t('reportBookingCount'), t('reportHours')],
      ...roomHours.map(({ room, bookingCount, hours }) => [room.name, bookingCount, numberFormat.format(hours)]),
    ]
    const content = `\uFEFF${rows.map((row) => row.map(escapeCsvValue).join(',')).join('\r\n')}`
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
    const downloadLink = document.createElement('a')
    downloadLink.href = url
    downloadLink.download = 'unirezerv-room-hours.csv'
    downloadLink.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <>
      <AdminPageHeader titleKey="reportsHeading" subtitleKey="reportsSubtitle" />

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-lg">
        <article className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-sm">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('reportConflictCount')}
          </span>
          <p className="font-headline text-headline-lg text-primary dark:text-accent-cyan tabular-nums">{conflictCount}</p>
        </article>
        <article className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-sm">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('reportAvgApprovalTime')}
          </span>
          <p className="font-headline text-headline-lg text-navy dark:text-on-navy tabular-nums">
            {averageApprovalHours === null
              ? t('reportNoData')
              : `${numberFormat.format(averageApprovalHours)} ${t('reportHoursUnit')}`}
          </p>
        </article>
        <article className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-sm">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('reportTotalBookingHours')}
          </span>
          <p className="font-headline text-headline-lg text-navy dark:text-on-navy tabular-nums">
            {numberFormat.format(totalBookingHours)} {t('reportHoursUnit')}
          </p>
        </article>
        <article className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-sm">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('reportUserFeedback')}
          </span>
          <p className="font-title text-title-lg text-secondary-text dark:text-navy-muted">{t('reportNoFeedback')}</p>
        </article>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-xl items-start">
        <section className="xl:col-span-8 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
          <div className="p-lg border-b border-border-subtle dark:border-border-dark flex flex-wrap items-center justify-between gap-md">
            <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('reportRoomHoursTitle')}</h2>
            <button
              type="button"
              onClick={downloadCsv}
              className="inline-flex items-center gap-xs min-h-[44px] px-md rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                download
              </span>
              {t('reportExportCsv')}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy">
                  <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                    {t('reportRoom')}
                  </th>
                  <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted text-right">
                    {t('reportBookingCount')}
                  </th>
                  <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted text-right">
                    {t('reportHours')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-border-dark">
                {roomHours.map(({ room, bookingCount, hours }) => (
                  <tr key={room.id}>
                    <td className="py-md px-lg font-label text-label-lg text-navy dark:text-on-navy">
                      {room.name}
                    </td>
                    <td className="py-md px-lg text-right font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums">
                      {bookingCount}
                    </td>
                    <td className="py-md px-lg text-right font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums">
                      {numberFormat.format(hours)} {t('reportHoursUnit')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-4 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
          <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('reportStatusBreakdown')}</h2>
          {statusCounts.map(({ status, count }) => (
            <div key={status} className="flex flex-col gap-xs">
              <div className="flex items-center justify-between gap-sm">
                <StatusBadge status={status} />
                <span className="font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums">{count}</span>
              </div>
              <div
                role="progressbar"
                aria-label={t(`status${status}`)}
                aria-valuemin={0}
                aria-valuemax={reservations.length}
                aria-valuenow={count}
                className="h-2.5 w-full rounded-full bg-surface-light dark:bg-navy overflow-hidden"
              >
                <div
                  className={`h-full rounded-full ${STATUS_BAR_CLASSES[status]}`}
                  style={{ width: `${reservations.length ? (count / reservations.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}
