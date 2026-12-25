import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import AsyncState from '../components/AsyncState'
import StatusBadge from '../components/StatusBadge'
import { listReservations } from '../api/reservations'
import { isMockApi } from '../api/client'
import { queryKeys } from '../api/queryKeys'
import type { ReservationStatus } from '../types/reservation'

const AVAILABLE_ROOMS = [
  { name: 'Akt zalı 101', metaKey: 'room101Meta', bookingName: 'Akt zalı 101' },
  { name: 'Konfrans zalı 204', metaKey: 'room204Meta', bookingName: 'Konfrans zalı 204' },
  { name: 'Seminar otağı 408', metaKey: 'room408Meta', bookingName: 'Seminar otağı 408' },
]

function statusIcon(status: ReservationStatus) {
  if (status === 'Approved') return 'check_circle'
  if (status === 'Pending') return 'schedule'
  return 'info'
}

export default function Dashboard() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const reservationsQuery = useQuery({ queryKey: queryKeys.reservations, queryFn: listReservations })
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  if (!user) return null
  if (reservationsQuery.isPending) return <AsyncState loading />
  if (reservationsQuery.isError) return <AsyncState loading={false} error={reservationsQuery.error} />
  const reservationList = reservationsQuery.data
  const userReservations = reservationList.filter((reservation) => reservation.applicant === user.name)
  const completedReservations = userReservations.filter(
    (reservation) => reservation.status === 'Approved' && reservation.date < today,
  )
  const activeCount = userReservations.filter(
    (reservation) => reservation.status === 'Approved' && reservation.date >= today,
  ).length
  const pendingCount = userReservations.filter((reservation) => reservation.status === 'Pending').length
  const upcomingReservations = userReservations
    .filter(
      (reservation) =>
        reservation.date >= today && (reservation.status === 'Approved' || reservation.status === 'Pending'),
    )
    .slice(0, 5)
  const recentReservations = userReservations.slice(0, 3)

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div className="min-w-0">
          <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">
            {t('welcomeTitle', { name: user.name })}
          </h1>
          <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">
            {t('welcomeSubtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-md">
          {isMockApi && <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm">{t('sampleData')}</span>}
          <Link
            to="/reservations/new"
            className="inline-flex items-center justify-center gap-sm whitespace-nowrap shrink-0 min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">{t('newReservation')}</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
        {[
          { key: 'statActive', count: activeCount, icon: 'event_available', iconClass: 'bg-blue-tint dark:bg-primary/20 text-primary dark:text-accent-cyan' },
          { key: 'statPending', count: pendingCount, icon: 'hourglass_top', iconClass: 'bg-cyan-tint dark:bg-accent-cyan/15 text-primary dark:text-accent-cyan' },
          { key: 'statCompleted', count: completedReservations.length, icon: 'task_alt', iconClass: 'bg-surface-light dark:bg-navy text-secondary-text dark:text-navy-muted border border-border-subtle dark:border-border-dark' },
        ].map((stat) => (
          <article
            key={stat.key}
            className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex items-center justify-between gap-md"
          >
            <div className="min-w-0">
              <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted block leading-snug">
                {t(stat.key)}
              </span>
              <p className="font-headline text-headline-lg text-navy dark:text-on-navy mt-xs tabular-nums">
                {stat.count}
              </p>
            </div>
            <div className={`w-12 h-12 rounded flex items-center justify-center shrink-0 ${stat.iconClass}`}>
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                {stat.icon}
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <section className="lg:col-span-8 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
          <div className="p-lg border-b border-border-subtle dark:border-border-dark flex flex-wrap items-center justify-between gap-md">
            <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('upcomingTitle')}</h2>
            <Link
              to="/my-requests"
              className="font-label text-label-lg text-primary dark:text-accent-cyan hover:underline whitespace-nowrap"
            >
              {t('viewAll')}
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy">
                  <th scope="col" className="py-sm px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                    {t('colRoomResource')}
                  </th>
                  <th scope="col" className="py-sm px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                    {t('colDate')}
                  </th>
                  <th scope="col" className="py-sm px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                    {t('colTime')}
                  </th>
                  <th scope="col" className="py-sm px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                    {t('colStatus')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-border-dark">
                {upcomingReservations.length ? (
                  upcomingReservations.map((reservation) => (
                    <tr
                      key={reservation.id}
                      className="cursor-pointer hover:bg-surface-light dark:hover:bg-navy/50 transition-colors"
                    >
                      <td className="py-md px-lg">
                        <Link to={`/my-requests?id=${encodeURIComponent(reservation.id)}`}>
                          <p className="font-label text-label-lg text-navy dark:text-on-navy">{reservation.room}</p>
                          <p className="font-body text-body-sm text-secondary-text dark:text-navy-muted">
                            {reservation.location}
                          </p>
                        </Link>
                      </td>
                      <td className="py-md px-lg font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums whitespace-nowrap">
                        {reservation.date}
                      </td>
                      <td className="py-md px-lg font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums whitespace-nowrap">
                        {reservation.time}
                      </td>
                      <td className="py-md px-lg">
                        <StatusBadge status={reservation.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-lg px-lg text-center text-body-sm text-secondary-text dark:text-navy-muted">
                      {t('noUpcoming')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-4 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
          <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('recentActivity')}</h2>
          <ul className="flex flex-col gap-md">
            {recentReservations.length ? (
              recentReservations.map((reservation) => (
                <li
                  key={reservation.id}
                  className="flex items-start gap-sm pb-md border-b border-border-light dark:border-border-dark"
                >
                  <span
                    className="material-symbols-outlined text-[18px] text-primary dark:text-accent-cyan mt-xs"
                    aria-hidden="true"
                  >
                    {statusIcon(reservation.status)}
                  </span>
                  <div>
                    <p className="font-body text-body-sm text-navy dark:text-on-navy">
                      {reservation.room} ({reservation.id}) — <StatusBadge status={reservation.status} variant="plain" />
                    </p>
                    <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted tabular-nums">
                      {reservation.date} · {reservation.time}
                    </span>
                  </div>
                </li>
              ))
            ) : (
              <li className="text-body-sm text-secondary-text dark:text-navy-muted">{t('noRecentActivity')}</li>
            )}
          </ul>
        </section>
      </div>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('availableToday')}</h2>
          <Link
            to="/reservations?tab=rooms"
            className="font-label text-label-lg text-primary dark:text-accent-cyan hover:underline whitespace-nowrap"
          >
            {t('viewAllRooms')}
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          {AVAILABLE_ROOMS.map((room) => (
            <div
              key={room.name}
              className="border border-border-subtle dark:border-border-dark rounded p-md bg-surface-light dark:bg-navy flex flex-col justify-between gap-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <h3 className="font-title text-title-md text-navy dark:text-on-navy min-w-0">{room.name}</h3>
                  <span className="font-label text-label-sm bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan px-sm py-xs rounded-full shrink-0 whitespace-nowrap">
                    {t('badgeFree')}
                  </span>
                </div>
                <p className="font-body text-body-sm text-secondary-text dark:text-navy-muted mt-xs">
                  {t(room.metaKey)}
                </p>
              </div>
              <Link
                to={`/reservations/new?room=${encodeURIComponent(room.bookingName)}`}
                className="inline-flex items-center justify-center min-h-[44px] px-md rounded border border-primary text-primary dark:text-accent-cyan dark:border-accent-cyan hover:bg-primary hover:text-on-primary font-label text-label-lg transition-colors"
              >
                {t('reserveBtn')}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
