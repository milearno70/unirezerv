import type { Reservation } from '../types/reservation'

function parseTimeRange(time: string): { start: string; end: string } | null {
  const match = /^(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})$/.exec(time)
  if (!match) return null

  return { start: match[1], end: match[2] }
}

export function findConflicts(
  resourceName: string,
  date: string,
  start: string,
  end: string,
  reservationList: readonly Reservation[],
): Reservation[] {
  if (!resourceName || !date || !start || !end || end <= start) return []

  return reservationList.filter((reservation) => {
    if (
      reservation.room !== resourceName ||
      reservation.date !== date ||
      (reservation.status !== 'Approved' && reservation.status !== 'Pending')
    ) {
      return false
    }

    const interval = parseTimeRange(reservation.time)
    return interval !== null && start < interval.end && end > interval.start
  })
}
