import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AsyncState from '../../components/AsyncState'
import { listLog, listReservations } from '../../api/reservations'
import { queryKeys } from '../../api/queryKeys'
import { listRooms } from '../../api/rooms'
import { isMockApi, requestApi } from '../../api/client'
import type { ReservationActionLog } from '../../types/reservation'

type PriorityItem = { code:string; rank:number }
const defaultPriorityOrder:Record<string,number>={P1:1,P2:2,P3:3,P4:4,P5:5}

const ACTIVITY_LABELS: Record<ReservationActionLog['action'], string> = {
  Submitted: 'activitySubmitted',
  Approved: 'statusApproved',
  Rejected: 'statusRejected',
  Cancelled: 'statusCancelled',
}

export default function AdminDashboard() {
  const { t, i18n } = useTranslation()
  const reservationsQuery = useQuery({ queryKey: queryKeys.reservations, queryFn: listReservations })
  const logsQuery = useQuery({ queryKey: queryKeys.reservationLog, queryFn: listLog })
  const roomsQuery = useQuery({ queryKey: queryKeys.rooms, queryFn: listRooms })
  const prioritiesQuery = useQuery({queryKey:['admin-priorities'],queryFn:()=>isMockApi?Promise.resolve(Object.entries(defaultPriorityOrder).map(([code,rank])=>({code,rank}))):requestApi<PriorityItem[]>('/api/priorities')})
  if (reservationsQuery.isPending || logsQuery.isPending || roomsQuery.isPending || prioritiesQuery.isPending) return <AsyncState loading />
  const queryError = reservationsQuery.error ?? logsQuery.error ?? roomsQuery.error ?? prioritiesQuery.error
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
  const priorityOrder = Object.fromEntries((prioritiesQuery.data ?? []).map(item=>[item.code,item.rank]))
  const pendingCount = reservations.filter((reservation) => reservation.status === 'Pending').length
  const pendingReservations = reservations
    .filter((reservation) => reservation.status === 'Pending')
    .sort(
      (a, b) =>
        (priorityOrder[a.priority] ?? 999) - (priorityOrder[b.priority] ?? 999) ||
        a.date.localeCompare(b.date) ||
        a.time.localeCompare(b.time),
    )
    .slice(0, 5)
  const approvedReservations = reservations.filter((reservation) => reservation.status === 'Approved')
  const maxRoomReservations = Math.max(
    1,
    ...rooms.map(
      (room) => approvedReservations.filter((reservation) => reservation.room === room.name).length,
    ),
  )

  return (
    <div className="flex-1 p-lg md:p-xl max-w-[1440px] w-full mx-auto flex flex-col gap-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('adminHeading')}</h1>
          <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">
            {t('adminSubtitle')}
          </p>
        </div>
        <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm self-start">
          {t('sampleData')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg">
        <Link
          to="/admin/requests?status=all"
          className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark hover:border-primary hover:bg-hover-bg/40 dark:hover:bg-navy-surface-soft rounded p-lg flex flex-col justify-between gap-sm transition-colors"
        >
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted block leading-snug">
            {t('statTotal')}
          </span>
          <p className="font-headline text-headline-lg text-navy dark:text-on-navy tabular-nums">
            {reservations.length}
          </p>
        </Link>
        <Link
          to="/admin/requests?status=Pending"
          className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark hover:border-primary hover:bg-hover-bg/40 dark:hover:bg-navy-surface-soft rounded p-lg flex flex-col justify-between gap-sm transition-colors"
        >
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted block leading-snug">
            {t('statPending')}
          </span>
          <p className="font-headline text-headline-lg text-primary dark:text-accent-cyan tabular-nums">
            {pendingCount}
          </p>
        </Link>
        <Link
          to="/admin/requests?status=Approved"
          className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark hover:border-primary hover:bg-hover-bg/40 dark:hover:bg-navy-surface-soft rounded p-lg flex flex-col justify-between gap-sm transition-colors"
        >
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted block leading-snug">
            {t('statApproved')}
          </span>
          <p className="font-headline text-headline-lg text-navy dark:text-on-navy tabular-nums">
            {approvedReservations.length}
          </p>
        </Link>
        <Link
          to="/admin/requests?status=all"
          className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark hover:border-primary hover:bg-hover-bg/40 dark:hover:bg-navy-surface-soft rounded p-lg flex flex-col justify-between gap-sm transition-colors"
        >
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted block leading-snug">
            {t('statResources')}
          </span>
          <p className="font-headline text-headline-lg text-navy dark:text-on-navy tabular-nums">{rooms.length}</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <section className="lg:col-span-8 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
          <div className="p-lg border-b border-border-subtle dark:border-border-dark flex flex-wrap items-center justify-between gap-sm">
            <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('pendingQueueTitle')}</h2>
            <Link
              to="/admin/requests"
              className="font-label text-label-lg text-primary dark:text-accent-cyan hover:underline whitespace-nowrap"
            >
              {t('viewAllRequests')}
            </Link>
          </div>
          <div className="divide-y divide-border-light dark:divide-border-dark">
            {pendingReservations.length === 0 ? (
              <p className="p-lg font-body text-body-sm text-secondary-text dark:text-navy-muted">{t('noPending')}</p>
            ) : (
              pendingReservations.map((reservation) => (
                <Link
                  key={reservation.id}
                  to={`/admin/requests?id=${encodeURIComponent(reservation.id)}`}
                  className="p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md hover:bg-hover-bg/40 dark:hover:bg-navy-surface-soft transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-sm">
                      <span className="font-mono text-mono-sm bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan px-sm py-xs rounded-sm shrink-0">
                        {reservation.priority}
                      </span>
                      <span className="font-label text-label-lg text-navy dark:text-on-navy">
                        {reservation.room}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-secondary-text dark:text-navy-muted mt-xs">
                      {reservation.applicant} · {reservation.date} · {reservation.time}
                    </p>
                  </div>
                  <span className="font-label text-label-lg text-primary dark:text-accent-cyan whitespace-nowrap">
                    {t('detailsBtn')}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>

        <div className="lg:col-span-4 flex flex-col gap-lg">
          <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
            <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('utilizationTitle')}</h2>
            <div className="flex flex-col gap-sm">
              {rooms.map((room) => {
                const approvedCount = approvedReservations.filter(
                  (reservation) => reservation.room === room.name,
                ).length
                const width = (approvedCount / maxRoomReservations) * 100

                return (
                  <div key={room.id}>
                    <div className="flex justify-between gap-sm text-body-sm mb-xs">
                      <span className="text-navy dark:text-on-navy">{room.name}</span>
                      <span className="font-mono text-primary dark:text-accent-cyan tabular-nums shrink-0">
                        {t('approvedCount', { count: approvedCount })}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-surface-light dark:bg-navy rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
            <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('recentActivityTitle')}</h2>
            {logs.length === 0 ? (
              <p className="text-body-sm text-secondary-text dark:text-navy-muted">{t('noRecentActivity')}</p>
            ) : (
              <ul className="flex flex-col gap-sm text-body-sm text-secondary-text dark:text-navy-muted">
                {logs.slice(0, 5).map((entry, index) => {
                  const reservation = reservations.find((item) => item.id === entry.reservationId)
                  const occurredAt = new Date(entry.at)
                  const timestamp = Number.isNaN(occurredAt.getTime())
                    ? entry.at
                    : new Intl.DateTimeFormat(i18n.language, {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      }).format(occurredAt)

                  return (
                    <li key={`${entry.reservationId}-${entry.at}-${index}`} className="flex flex-col gap-xs">
                      <span>
                        {entry.reservationId} · {reservation?.room ?? ''} — {t(ACTIVITY_LABELS[entry.action])}
                      </span>
                      <span className="text-secondary-text dark:text-navy-muted">
                        {entry.by} · {timestamp}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
