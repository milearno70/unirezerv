import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/useAuth'
import AsyncState from '../components/AsyncState'
import { createReservation, listReservations } from '../api/reservations'
import { isMockApi } from '../api/client'
import type { CreateReservationInput } from '../api/reservations'
import { invalidateReservationData, queryKeys } from '../api/queryKeys'
import { listRooms } from '../api/rooms'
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
    eventName: z.string().trim().min(1, 'errRequired'),
    purpose: z.string().trim().min(1, 'errRequired'),
    attendeeCount: z.coerce.number().int().min(1),
    needsSound: z.boolean(),
    needsMedia: z.boolean(),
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

export default function NewReservation() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()
  const [today] = useState(() => getLocalDate(new Date()))
  const reservationsQuery = useQuery({ queryKey: queryKeys.reservations, queryFn: listReservations })
  const roomsQuery = useQuery({ queryKey: queryKeys.rooms, queryFn: listRooms })
  const createMutation = useMutation({
    mutationFn: createReservation,
    onSuccess: () => invalidateReservationData(queryClient),
  })
  const requestedRoom = searchParams.get('room') ?? ''
  const requestedDate = searchParams.get('date') ?? ''
  const requestedStart = searchParams.get('start') ?? ''
  const requestedEnd = searchParams.get('end') ?? ''
  const defaultDate = requestedDate || today
  const rooms = roomsQuery.data
  const reservationList = reservationsQuery.data ?? []

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      resource: '',
      date: defaultDate,
      start: requestedStart || '10:00',
      end: requestedEnd || '12:00',
      eventName: '',
      purpose: '',
      attendeeCount: 1,
      needsSound: false,
      needsMedia: false,
      notes: '',
    },
  })

  const selectedResource = useWatch({ control, name: 'resource' })
  const selectedDate = useWatch({ control, name: 'date' })
  const selectedStart = useWatch({ control, name: 'start' })
  const selectedEnd = useWatch({ control, name: 'end' })
  const selectedRoom = rooms?.find((room) => room.name === selectedResource)
  useEffect(() => {
    if (!rooms?.length) return
    const hasSelectedRoom = rooms.some((room) => room.name === selectedResource)
    if (hasSelectedRoom) return
    const defaultRoom = rooms.some((room) => room.name === requestedRoom)
      ? requestedRoom
      : rooms[0].name
    setValue('resource', defaultRoom)
  }, [rooms, requestedRoom, selectedResource, setValue])

  const invalidInterval = Boolean(selectedStart && selectedEnd && selectedEnd <= selectedStart)
  const conflicts =
    selectedResource && selectedDate && selectedStart && selectedEnd && selectedEnd > selectedStart
      ? findConflicts(selectedResource, selectedDate, selectedStart, selectedEnd, reservationList)
      : []

  if (reservationsQuery.isPending || roomsQuery.isPending) return <AsyncState loading />
  const queryError = reservationsQuery.error ?? roomsQuery.error
  if (queryError) return <AsyncState loading={false} error={queryError} />
  if (!rooms || rooms.length === 0) {
    return <p role="status" className="font-body text-body-md text-secondary-text dark:text-navy-muted">{t('noRoomsFound')}</p>
  }

  const submitReservation = (values: FormValues) => {
    clearErrors()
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
          field === 'eventName' ||
          field === 'notes'
        ) {
          setError(field, { type: 'manual', message: issue.message })
        }
      })
      return
    }

    const room = rooms.find((item) => item.name === result.data.resource)
    if (!room) {
      setError('resource', { type: 'manual', message: 'errRequired' })
      return
    }

    const newReservation: CreateReservationInput = {
      applicant: user.name,
      department: user.department,
      room: room.name,
      location: room.location,
      date: result.data.date,
      time: `${result.data.start} – ${result.data.end}`,
      priority: user.priority,
      eventName: result.data.eventName,
      purpose: result.data.purpose,
      attendeeCount: result.data.attendeeCount,
      needsSound: result.data.needsSound,
      needsMedia: result.data.needsMedia,
      notes: result.data.notes.trim(),
    }

    createMutation.mutate(newReservation, { onSuccess: () => navigate('/my-requests') })
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('formHeading')}</h1>
          <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">{t('formSubtitle')}</p>
        </div>
        {isMockApi && <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm self-start">{t('sampleData')}</span>}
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
              aria-describedby={errors.resource ? 'reservation-resource-error' : undefined}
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
              <span id="reservation-resource-error" role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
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
                aria-describedby={errors.date ? 'reservation-date-error' : undefined}
                {...register('date')}
                className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.date?.message && (
                <span id="reservation-date-error" role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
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
                aria-describedby={errors.start ? 'reservation-start-error' : undefined}
                {...register('start')}
                className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.start?.message && (
                <span id="reservation-start-error" role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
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
                aria-describedby={errors.end ? 'reservation-end-error' : undefined}
                {...register('end')}
                className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.end?.message && (
                <span id="reservation-end-error" role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
                  {t(errors.end.message)}
                </span>
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-navy dark:text-on-navy">Tədbirin adı</span>
              <input type="text" required {...register('eventName')} placeholder="Məsələn, elmi seminar" className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
              {errors.eventName?.message && <span role="alert" className="text-body-sm text-primary">{t(errors.eventName.message)}</span>}
            </label>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-navy dark:text-on-navy">İştirakçı sayı</span>
              <input type="number" min="1" step="1" required {...register('attendeeCount')} className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
            </label>
          </div>

          <div className="flex flex-wrap gap-lg">
            <label className="inline-flex items-center gap-sm text-body-md text-navy dark:text-on-navy">
              <input type="checkbox" {...register('needsSound')} className="h-4 w-4 rounded border-border-subtle text-primary focus:ring-primary" />
              Səs sistemi tələb olunur
            </label>
            <label className="inline-flex items-center gap-sm text-body-md text-navy dark:text-on-navy">
              <input type="checkbox" {...register('needsMedia')} className="h-4 w-4 rounded border-border-subtle text-primary focus:ring-primary" />
              Media/fotoqraf dəstəyi tələb olunur
            </label>
          </div>

          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('purposeLabel')}</span>
            <input
              type="text"
              aria-required="true"
              aria-invalid={Boolean(errors.purpose)}
              aria-describedby={errors.purpose ? 'reservation-purpose-error' : undefined}
              placeholder={t('purposePlaceholder')}
              {...register('purpose')}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.purpose?.message && (
              <span id="reservation-purpose-error" role="alert" className="text-body-sm text-primary dark:text-accent-cyan">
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
              disabled={user?.priority === null || createMutation.isPending}
              className="inline-flex items-center justify-center gap-sm min-h-[44px] px-xl rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                send
              </span>
              <span>{t(createMutation.isPending ? 'loading' : 'submitBtn')}</span>
            </button>
          </div>
          {createMutation.isError && (
            <p role="alert" className="font-body text-body-sm text-primary dark:text-accent-cyan">
              {t('apiOperationError')}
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
