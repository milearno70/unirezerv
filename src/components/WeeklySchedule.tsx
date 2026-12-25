import { useState } from 'react'
import { addDays, addWeeks, format, isSameWeek, startOfWeek } from 'date-fns'
import { az, enUS, ru } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Room } from '../types/room'
import type { Reservation, ReservationStatus } from '../types/reservation'
import RequestDetailsModal from './RequestDetailsModal'

interface WeeklyScheduleProps {
  reservations: Reservation[]
  pendingCount: number
  rooms: Room[]
}

const WEEKDAY_KEYS = ['scheduleMonday', 'scheduleTuesday', 'scheduleWednesday', 'scheduleThursday', 'scheduleFriday']
const DATE_LOCALES = { az, en: enUS, ru }

const statusClassNames: Record<Extract<ReservationStatus, 'Approved' | 'Pending'>, string> = {
  Approved: 'bg-primary text-on-primary hover:bg-primary-hover',
  Pending: 'bg-cyan-tint dark:bg-accent-cyan/15 text-navy dark:text-accent-cyan border border-accent-cyan/40',
}

const statusKeys = {
  Approved: 'statusApproved',
  Pending: 'statusPending',
} as const

export default function WeeklySchedule({ reservations, pendingCount, rooms }: WeeklyScheduleProps) {
  const { t, i18n } = useTranslation()
  const [currentWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [weekStart, setWeekStart] = useState(currentWeekStart)
  const [selectedRoom, setSelectedRoom] = useState('')
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null)
  const language = i18n.resolvedLanguage?.split('-')[0] ?? 'az'
  const dateLocale = DATE_LOCALES[language as keyof typeof DATE_LOCALES] ?? az
  const days = Array.from({ length: 5 }, (_, index) => addDays(weekStart, index))
  const visibleRooms = selectedRoom ? rooms.filter((room) => room.name === selectedRoom) : rooms
  const visibleReservations = reservations.filter(
    (reservation) =>
      (reservation.status === 'Approved' || reservation.status === 'Pending') &&
      (!selectedRoom || reservation.room === selectedRoom),
  )

  const formatDate = (date: Date, pattern: string) => format(date, pattern, { locale: dateLocale })
  const weekLabel = `${formatDate(days[0], 'd MMM')} – ${formatDate(days[4], 'd MMM yyyy')}`

  return (
    <>
      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
        <div className="p-md sm:p-lg border-b border-border-subtle dark:border-border-dark flex flex-col gap-md">
          <div className="flex flex-wrap items-center justify-between gap-md">
            <div className="flex flex-wrap items-center gap-sm">
              <button
                type="button"
                aria-pressed={isSameWeek(weekStart, currentWeekStart, { weekStartsOn: 1 })}
                onClick={() => setWeekStart(currentWeekStart)}
                className="inline-flex items-center gap-xs min-h-[40px] px-md rounded-full border border-primary bg-blue-tint dark:bg-primary/20 text-primary dark:text-accent-cyan font-label text-label-lg"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  calendar_today
                </span>
                {t('scheduleThisWeek')}
              </button>
              <label className="inline-flex items-center gap-xs min-h-[40px] px-md rounded-full border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-navy dark:text-on-navy font-label text-label-lg">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  meeting_room
                </span>
                <span className="sr-only">{t('scheduleRoomFilter')}</span>
                <select
                  aria-label={t('scheduleRoomFilter')}
                  value={selectedRoom}
                  onChange={(event) => setSelectedRoom(event.target.value)}
                  className="border-0 p-0 pr-5 bg-transparent text-inherit font-inherit focus:ring-0"
                >
                  <option value="">{t('scheduleAllRooms')}</option>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.name}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center gap-sm">
              <button
                type="button"
                aria-label={t('schedulePreviousWeek')}
                onClick={() => setWeekStart((current) => addWeeks(current, -1))}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy hover:border-primary"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <span aria-live="polite" className="font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums">
                {weekLabel}
              </span>
              <button
                type="button"
                aria-label={t('scheduleNextWeek')}
                onClick={() => setWeekStart((current) => addWeeks(current, 1))}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy hover:border-primary"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy">
                <th scope="col" className="w-[240px] py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('scheduleResource')}
                </th>
                {days.map((day, index) => (
                  <th
                    key={formatDate(day, 'yyyy-MM-dd')}
                    scope="col"
                    className="py-md px-sm text-center font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted"
                  >
                    <span className="block">{t(WEEKDAY_KEYS[index])}</span>
                    <span className="block mt-xs font-mono text-mono-sm normal-case tabular-nums">
                      {formatDate(day, 'd MMM')}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark">
              {visibleRooms.map((room) => (
                <tr key={room.id}>
                  <th scope="row" className="py-md px-md text-left align-middle">
                    <span className="block font-label text-label-lg text-navy dark:text-on-navy">{room.name}</span>
                    <span className="block mt-xs text-body-sm text-secondary-text dark:text-navy-muted">
                      {room.capacity === null ? t('capacityPending') : t('scheduleCapacity', { count: room.capacity })}
                    </span>
                  </th>
                  {days.map((day) => {
                    const date = formatDate(day, 'yyyy-MM-dd')
                    const cellReservations = visibleReservations.filter(
                      (reservation) => reservation.room === room.name && reservation.date === date,
                    )

                    return (
                      <td key={date} className="min-w-[120px] py-sm px-xs align-middle">
                        {cellReservations.length ? (
                          <div className="flex flex-col gap-xs">
                            {cellReservations.map((reservation) => (
                              <button
                                key={reservation.id}
                                type="button"
                                title={`${t(statusKeys[reservation.status as 'Approved' | 'Pending'])} · ${reservation.id}`}
                                onClick={() => setSelectedReservation(reservation)}
                                className={`w-full min-h-[48px] rounded px-sm py-xs text-left transition-colors ${statusClassNames[reservation.status as 'Approved' | 'Pending']}`}
                              >
                                <span className="block font-mono text-mono-sm tabular-nums">
                                  {reservation.time.split(' – ')[0]}
                                </span>
                                <span className="block text-[11px] leading-tight opacity-90">{reservation.id}</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <Link
                            to={`/reservations/new?room=${encodeURIComponent(room.name)}&date=${date}`}
                            aria-label={t('scheduleEmptyCell', {
                              room: room.name,
                              date: formatDate(day, 'PPPP'),
                            })}
                            className="w-full min-h-[48px] inline-flex items-center justify-center rounded border border-dashed border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-secondary-text dark:text-navy-muted hover:border-primary hover:text-primary dark:hover:text-accent-cyan transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              add
                            </span>
                          </Link>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
              {visibleRooms.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-lg px-md text-center text-body-sm text-secondary-text dark:text-navy-muted">
                    {t('noRoomsFound')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-md sm:p-lg border-t border-border-subtle dark:border-border-dark flex flex-col gap-md">
          <div className="flex flex-wrap items-center gap-md">
            <span className="inline-flex items-center gap-xs text-body-sm text-secondary-text dark:text-navy-muted">
              <span className="w-3 h-3 rounded-sm bg-primary" aria-hidden="true" />
              {t('statusApproved')}
            </span>
            <span className="inline-flex items-center gap-xs text-body-sm text-secondary-text dark:text-navy-muted">
              <span className="w-3 h-3 rounded-sm bg-cyan-tint border border-accent-cyan/40" aria-hidden="true" />
              {t('statusPending')}
            </span>
            <span className="inline-flex items-center gap-xs text-body-sm text-secondary-text dark:text-navy-muted">
              <span className="w-3 h-3 rounded-sm bg-surface-light border border-border-subtle" aria-hidden="true" />
              {t('scheduleFree')}
            </span>
          </div>
          <p className="inline-flex items-center gap-xs text-body-sm text-primary dark:text-accent-cyan">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              notifications_active
            </span>
            {t('schedulePendingCount', { count: pendingCount })}
          </p>
        </div>
      </section>
      <RequestDetailsModal request={selectedReservation} onClose={() => setSelectedReservation(null)} />
    </>
  )
}
