import type { AuthUser } from '../mocks/users'
import type { Reservation, ReservationActionLog, ReservationStatus } from '../types/reservation'

export interface NotificationItem {
  id: string
  room: string
  applicant: string
  date: string
  status?: ReservationStatus
  at?: string
  kind: 'status' | 'pending' | 'system'
  title?: string
  message?: string
  readAt?: string | null
}

function latestLogTime(logs: ReservationActionLog[], reservationId: string): string | undefined {
  return logs
    .filter((entry) => entry.reservationId === reservationId)
    .reduce<string | undefined>((latest, entry) => {
      if (!latest || entry.at > latest) return entry.at
      return latest
    }, undefined)
}

function orderByLogTime(
  reservations: Reservation[],
  logs: ReservationActionLog[],
): Array<{ reservation: Reservation; at?: string }> {
  return reservations
    .map((reservation, index) => ({ reservation, at: latestLogTime(logs, reservation.id), index }))
    .sort((a, b) => {
      if (a.at && b.at) return b.at.localeCompare(a.at) || a.index - b.index
      if (a.at) return -1
      if (b.at) return 1
      return a.index - b.index
    })
    .map(({ reservation, at }) => ({ reservation, at }))
}

export function getNotificationItems(
  user: AuthUser,
  isAdmin: boolean,
  reservations: Reservation[],
  logs: ReservationActionLog[],
): NotificationItem[] {
  if (isAdmin) {
    return orderByLogTime(
      reservations.filter((reservation) => reservation.status === 'Pending'),
      logs,
    ).map(({ reservation, at }) => ({
      id: reservation.id,
      room: reservation.room,
      applicant: reservation.applicant,
      date: reservation.date,
      status: reservation.status,
      at,
      kind: 'pending',
    }))
  }

  return orderByLogTime(
    reservations.filter((reservation) => reservation.applicant === user.name),
    logs,
  )
    .slice(0, 5)
    .map(({ reservation, at }) => ({
      id: reservation.id,
      room: reservation.room,
      applicant: reservation.applicant,
      date: reservation.date,
      status: reservation.status,
      at,
      kind: 'status',
    }))
}

export function countUnreadNotifications(items: NotificationItem[], seenAt: string | null): number {
  return items.filter((item) => item.kind === 'system' ? !item.readAt : (!seenAt ? item.at !== undefined : item.at !== undefined && item.at > seenAt)).length
}
