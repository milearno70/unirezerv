import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/useAuth'
import { addReservation, getReservations } from '../mocks/store'
import { rooms } from '../mocks/rooms'
import { reservations as mockReservations } from '../mocks/reservations'
import type { Reservation } from '../types/reservation'
import { findConflicts } from '../utils/conflicts'

function getLocalDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const reservationSchema = z
  .object({
    resource: z.string().min(1, 'errRequired'),
    date: z.string().min(1, 'errRequired'),
    start: z.string().min(1, 'errRequired'),
    end: z.string().min(1, 'errRequired'),
    purpose: z.string().trim().min(1, 'errRequired'),
    notes: z.string(),
  })
  .superRefine((values, context) => {
    if (values.date && values.date < getLocalDate(new Date())) {
      context.addIssue({ code: 'custom', path: ['date'], message: 'errPastDate' })
    }
    if (values.start && values.end && values.end <= values.start) {
      context.addIssue({ code: 'custom', path: ['end'], message: 'errTimeOrder' })
    }
  })

type FormValues = z.infer<typeof reservationSchema>

function loadReservationStore() {
  try {
    return { reservations: getReservations(), unavailable: false }
  } catch {
    return { reservations: mockReservations, unavailable: true }
  }
}

function nextReservationId(reservationList: readonly Reservation[]) {
  const highestNumber = reservationList.reduce((highest, reservation) => {
    const number = /^#UR-(\d+)$/.exec(reservation.id)
    return number ? Math.max(highest, Number(number[1])) : highest
  }, 0)
  return `#UR-${highestNumber + 1}`
}

export default function NewReservation() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [today] = useState(() => getLocalDate(new Date()))
  const [storeState, setStoreState] = useState(loadReservationStore)
  const [storeError, setStoreError] = useState(storeState.unavailable)
  const requestedRoom = searchParams.get('room') ?? ''
  const requestedDate = searchParams.get('date') ?? ''
  const requestedStart = searchParams.get('start') ?? ''
  const requestedEnd = searchParams.get('end') ?? ''
  const defaultRoom = rooms.some((room) => room.name === requestedRoom) ? requestedRoom : rooms[0].name
  const defaultDate = requestedDate && requestedDate >= today ? requestedDate : today

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      resource: defaultRoom,
      date: defaultDate,
      start: requestedStart || '10:00',
      end: requestedEnd || '12:00',
      purpose: '',
      notes: '',
    },
  })

  const reservationList = storeState.reservations
  const selectedResource = useWatch({ control, name: 'resource' })
  const selectedDate = useWatch({ control, name: 'date' })
  const selectedStart = useWatch({ control, name: 'start' })
  const selectedEnd = useWatch({ control, name: 'end' })
  const selectedRoom = rooms.find((room) => room.name === selectedResource)
  const invalidInterval = Boolean(selectedStart && selectedEnd && selectedEnd <= selectedStart)
  const conflicts =
    selectedResource && selectedDate && selectedStart && selectedEnd && selectedEnd > selectedStart
      ? findConflicts(selectedResource, selectedDate, selectedStart, selectedEnd, reservationList)
      : []

  const submitReservation = (values: FormValues) => {
    clearErrors()
    setStoreError(false)
    if (!user) throw new Error('NewReservation requires an authenticated user')
    if (user.priority === null) return

    const result = reservationSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (
          field === 'resource' ||
          field === 'date' ||
          field === 'start' ||
          field === 'end' ||
          field === 'purpose' ||
          field === 'notes'
        ) {
          setError(field, { type: 'manual', message: issue.message })
        }
      })
      return
    }

    if (storeState.unavailable) {
      setStoreError(true)
      return
    }

    const room = rooms.find((item) => item.name === result.data.resource)
    if (!room) {
      setError('resource', { type: 'manual', message: 'errRequired' })
      return
    }

    const newReservation: Reservation = {
      id: nextReservationId(reservationList),
      applicant: user.name,
      department: user.department,
      room: room.name,
      location: room.location,
      date: result.data.date,
      time: `${result.data.start} – ${result.data.end}`,
      priority: user.priority,
      status: 'Pending',
      purpose: result.data.purpose,
      notes: result.data.notes.trim(),
    }

    try {
      setStoreState({ reservations: addReservation(newReservation), unavailable: false })
      navigate('/my-requests')
    } catch {
      setStoreState((current) => ({ ...current, unavailable: true }))
      setStoreError(true)
    }
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('formHeading')}</h1>
          <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">{t('formSubtitle')}</p>
        </div>
        <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm self-start">
          {t('sampleData')}
        </span>
      </div>

      {user?.priority === null && (
        <p role="status" className="font-body text-body-sm text-secondary-text dark:text-navy-muted">
          {t('adminReservationDisabled')}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <form
          noValidate
          onSubmit={handleSubmit(submitReservation)}
          className="lg:col-span-8 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg sm:p-xl flex flex-col gap-lg"
        >
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('resourceLabel')}</span>
            <select
              aria-required="true"
              aria-invalid={Boolean(errors.resource)}
              {...register('resource')}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.name}>
                  {room.name}
                </option>
              ))}
            </select>
            {errors.resource?.message && (
              <span role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
                {t(errors.resource.message)}
              </span>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('resDateLabel')}</span>
              <input
                type="date"
                min={today}
                aria-required="true"
                aria-invalid={Boolean(errors.date)}
                {...register('date')}
                className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.date?.message && (
                <span role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
                  {t(errors.date.message)}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('startTime')}</span>
              <input
                type="time"
                aria-required="true"
                aria-invalid={Boolean(errors.start)}
                {...register('start')}
                className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.start?.message && (
                <span role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
                  {t(errors.start.message)}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('endTime')}</span>
              <input
                type="time"
                aria-required="true"
                aria-invalid={Boolean(errors.end)}
                {...register('end')}
                className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.end?.message && (
                <span role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
                  {t(errors.end.message)}
                </span>
              )}
            </label>
          </div>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('purposeLabel')}</span>
            <input
              type="text"
              aria-required="true"
              aria-invalid={Boolean(errors.purpose)}
              placeholder={t('purposePlaceholder')}
              {...register('purpose')}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.purpose?.message && (
              <span role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
                {t(errors.purpose.message)}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('notesLabel')}</span>
            <textarea
              rows={3}
              placeholder={t('notesPlaceholder')}
              {...register('notes')}
              className="w-full p-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>

          <div className="pt-sm flex flex-wrap items-center justify-between gap-md border-t border-border-light dark:border-border-dark">
            <Link
              to="/reservations"
              className="inline-flex items-center justify-center min-h-[44px] px-lg rounded border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy hover:border-primary hover:bg-hover-bg dark:hover:bg-navy font-label text-label-lg transition-colors"
            >
              {t('cancelBtn')}
            </Link>
            <button
              type="submit"
              disabled={user?.priority === null}
              className="inline-flex items-center justify-center gap-sm min-h-[44px] px-xl rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                send
              </span>
              <span>{t('submitBtn')}</span>
            </button>
          </div>
          {storeError && (
            <p role="alert" className="font-body text-body-sm text-primary dark:text-accent-cyan">
              {t('storageError')}
            </p>
          )}
        </form>

        <aside className="lg:col-span-4 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg sm:p-xl flex flex-col gap-lg">
          <div className="flex flex-wrap items-center justify-between gap-sm pb-md border-b border-border-subtle dark:border-border-dark">
            <h2 className="font-title text-title-md text-navy dark:text-on-navy min-w-0">{t('summaryTitle')}</h2>
            <span
              className={`inline-flex items-center gap-xs font-label text-label-sm px-sm py-xs rounded-full shrink-0 whitespace-nowrap ${
                conflicts.length
                  ? 'bg-blue-tint dark:bg-primary/20 text-primary dark:text-accent-cyan'
                  : 'bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan'
              }`}
            >
              {t(conflicts.length ? 'conflictBadge' : 'availableBadge')}
            </span>
          </div>

          <div className="flex flex-col gap-md">
            <div>
              <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                {t('selectedResource')}
              </span>
              <p className="font-title text-title-md text-navy dark:text-on-navy mt-xs">
                {selectedRoom?.name ?? selectedResource}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-md">
              <div>
                <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('dateLabel')}
                </span>
                <p className="font-mono text-mono-sm text-navy dark:text-on-navy mt-xs tabular-nums">{selectedDate}</p>
              </div>
              <div>
                <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('timeInterval')}
                </span>
                <p className="font-mono text-mono-sm text-navy dark:text-on-navy mt-xs tabular-nums">
                  {selectedStart} – {selectedEnd}
                </p>
              </div>
            </div>

            {invalidInterval ? (
              <div
                role="alert"
                className="p-md rounded bg-blue-tint dark:bg-primary/20 border border-primary flex items-start gap-sm text-primary dark:text-on-navy"
              >
                <span className="material-symbols-outlined text-[20px] text-primary dark:text-accent-cyan shrink-0" aria-hidden="true">
                  warning
                </span>
                <p className="font-body text-body-sm">{t('errTimeOrder')}</p>
              </div>
            ) : conflicts.length ? (
              <div
                role="alert"
                className="p-md rounded bg-blue-tint dark:bg-primary/20 border border-primary flex flex-col items-start gap-sm text-primary dark:text-on-navy"
              >
                <div className="flex items-start gap-sm">
                  <span className="material-symbols-outlined text-[20px] text-primary dark:text-accent-cyan shrink-0" aria-hidden="true">
                    warning
                  </span>
                  <p className="font-label text-label-lg">{t('conflictTitle')}</p>
                </div>
                <ul className="w-full flex flex-col gap-sm">
                  {conflicts.map((conflict) => (
                    <li
                      key={conflict.id}
                      className="p-sm rounded bg-surface dark:bg-navy-elevated border border-primary/20 flex flex-col gap-xs text-body-sm"
                    >
                      <span className="font-label text-label-lg">{conflict.id}</span>
                      <span>
                        {t('conflictBy')}: {conflict.applicant}
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">{conflict.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="p-md rounded bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark flex items-start gap-sm">
                <span
                  className="material-symbols-outlined text-[20px] text-primary dark:text-accent-cyan shrink-0"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <p className="font-body text-body-sm text-secondary-text dark:text-navy-muted">{t('noConflictNote')}</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  )
}
