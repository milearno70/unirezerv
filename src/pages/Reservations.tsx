import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { calendarReservations, rooms, type Room, type RoomAvailability } from '../mocks/rooms'

const equipmentOptions = [
  { value: 'Proyektor', labelKey: 'eqProjector' },
  { value: 'Səs sistemi', labelKey: 'eqAudio' },
  { value: 'Ağıllı lövhə', labelKey: 'eqBoard' },
]

const availabilityStyles: Record<RoomAvailability, { labelKey: string; badge: string; action: string }> = {
  free: {
    labelKey: 'statusFree',
    badge: 'bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan',
    action: 'bg-primary text-on-primary hover:bg-primary-hover',
  },
  pending: {
    labelKey: 'statusPendingReq',
    badge: 'bg-cyan-tint dark:bg-accent-cyan/15 text-navy dark:text-accent-cyan',
    action:
      'border border-primary text-primary dark:text-accent-cyan dark:border-accent-cyan hover:bg-primary hover:text-on-primary',
  },
  occupied: {
    labelKey: 'statusOccupied',
    badge:
      'bg-surface-light dark:bg-navy text-secondary-text dark:text-navy-muted border border-border-subtle dark:border-border-dark',
    action: 'border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy hover:border-primary',
  },
}

function getAvailability(room: Room, date: string, start: string, end: string): RoomAvailability {
  if (!date || !start || !end || end <= start) return 'free'

  const overlapping = calendarReservations.filter(
    (reservation) =>
      reservation.room === room.name &&
      reservation.date === date &&
      reservation.start < end &&
      reservation.end > start,
  )

  if (overlapping.some((reservation) => reservation.status === 'Approved')) return 'occupied'
  if (overlapping.some((reservation) => reservation.status === 'Pending')) return 'pending'
  return 'free'
}

export default function Reservations() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const selectedTab = searchParams.get('tab')
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '')
  const [building, setBuilding] = useState('')
  const [capacity, setCapacity] = useState(0)
  const [equipment, setEquipment] = useState('')
  const [date, setDate] = useState('2026-12-04')
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('12:00')

  useEffect(() => {
    if (selectedTab !== 'rooms' && selectedTab !== 'equipment') return

    const targetId = selectedTab === 'equipment' ? 'equipment-filter' : 'rooms-section'
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [selectedTab])

  const visibleRooms = rooms.filter((room) => {
    const matchesSearch = `${room.name} ${room.building} ${room.equipment.join(' ')}`
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase())
    return (
      matchesSearch &&
      (!building || room.building === building) &&
      room.capacity >= capacity &&
      (!equipment || room.equipment.includes(equipment))
    )
  })
  const invalidTimeRange = Boolean(startTime && endTime && endTime <= startTime)

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('resHeading')}</h1>
          <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">{t('resSubtitle')}</p>
        </div>
        <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm self-start">
          {t('sampleData')}
        </span>
      </div>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.1fr)] gap-md items-end">
          <label className="flex flex-col justify-between gap-xs">
            <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
              {t('searchByRoom')}
            </span>
            <div className="relative">
              <span
                className="material-symbols-outlined text-[18px] text-secondary-text dark:text-navy-muted absolute left-md top-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('roomSearchPlaceholder')}
                className="h-12 w-full pl-10 pr-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
          </label>

          <label className="flex flex-col justify-between gap-xs">
            <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
              {t('buildingLabel')}
            </span>
            <select
              value={building}
              onChange={(event) => setBuilding(event.target.value)}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="">{t('allBuildings')}</option>
              <option value="Əsas korpus">{t('mainBuilding')}</option>
              <option value="Mühəndislik korpusu">{t('engBuilding')}</option>
              <option value="B korpusu">{t('bBuilding')}</option>
            </select>
          </label>

          <label className="flex flex-col justify-between gap-xs">
            <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted whitespace-nowrap">
              {t('minCapacity')}
            </span>
            <select
              value={capacity}
              onChange={(event) => setCapacity(Number(event.target.value))}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value={0}>{t('anyCapacity')}</option>
              <option value={20}>{t('cap20')}</option>
              <option value={40}>{t('cap40')}</option>
              <option value={100}>{t('cap100')}</option>
            </select>
          </label>

          <label className="flex flex-col justify-between gap-xs">
            <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
              {t('equipmentLabel')}
            </span>
            <select
              id="equipment-filter"
              value={equipment}
              onChange={(event) => setEquipment(event.target.value)}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="">{t('allEquipment')}</option>
              {equipmentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col justify-between gap-xs">
            <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
              {t('dateLabel')}
            </span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
        </div>

        <div className="mt-md pt-md border-t border-border-light dark:border-border-dark flex flex-wrap items-end justify-between gap-md">
          <div className="flex flex-wrap items-center gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                {t('startTime')}
              </span>
              <input
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                className="h-12 px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                {t('endTime')}
              </span>
              <input
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                className="h-12 px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
          </div>
          <span aria-live="polite" className="font-mono text-mono-sm text-primary dark:text-accent-cyan tabular-nums">
            {visibleRooms.length} {t('roomsShownSuffix')}
          </span>
        </div>
        {invalidTimeRange && (
          <p role="alert" className="mt-sm text-body-sm text-primary dark:text-accent-cyan">
            {t('errTimeOrder')}
          </p>
        )}
      </section>

      <section
        id="rooms-section"
        className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy">
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted align-middle">
                  {t('colRoomName')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted align-middle">
                  {t('colBuildingFloor')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted align-middle">
                  {t('colCapacity')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted align-middle">
                  {t('colEquipment')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted text-center align-middle min-w-[140px] whitespace-nowrap">
                  {t('colAvailability')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted text-center align-middle min-w-[140px] whitespace-nowrap">
                  {t('colAction')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark">
              {visibleRooms.length ? (
                visibleRooms.map((room) => {
                  const availability = invalidTimeRange
                    ? 'free'
                    : getAvailability(room, date, startTime, endTime)
                  const styles = availabilityStyles[availability]

                  return (
                    <tr key={room.id}>
                      <td className="py-md px-md font-label text-label-lg text-navy dark:text-on-navy align-middle">
                        {room.name}
                      </td>
                      <td className="py-md px-md text-body-sm text-secondary-text dark:text-navy-muted align-middle">
                        {t(room.locationKey)}
                      </td>
                      <td className="py-md px-md font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums align-middle">
                        {room.capacity}
                      </td>
                      <td className="py-md px-md text-body-sm text-secondary-text dark:text-navy-muted align-middle">
                        {t(room.equipmentKey)}
                      </td>
                      <td className="py-md px-md text-center align-middle min-w-[140px]">
                        <span
                          className={`inline-flex items-center justify-center whitespace-nowrap font-label text-label-sm px-sm py-xs rounded-full ${styles.badge}`}
                        >
                          {t(styles.labelKey)}
                        </span>
                      </td>
                      <td className="py-md px-md text-center align-middle min-w-[140px]">
                        <Link
                          to={`/reservations/new?room=${encodeURIComponent(room.name)}`}
                          className={`inline-flex items-center justify-center whitespace-nowrap min-h-[44px] px-md rounded font-label text-label-lg transition-colors ${styles.action}`}
                        >
                          {t('reserveBtn')}
                        </Link>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-lg px-md text-center text-body-sm text-secondary-text dark:text-navy-muted">
                    {t('noRoomsFound')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
