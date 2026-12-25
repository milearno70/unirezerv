export type ReservationStatus = 'Approved' | 'Pending' | 'Rejected' | 'Cancelled'

export type Priority = string

export interface Reservation {
  id: string
  applicant: string
  department: string
  room: string
  location: string
  /** ISO tarix: 2026-12-06 */
  date: string
  /** "10:00 – 12:00" */
  time: string
  priority: Priority
  status: ReservationStatus
  purpose: string
  notes: string
  eventName?: string
  attendeeCount?: number
  needsSound?: boolean
  needsMedia?: boolean
  hallId?: string
}

export interface ReservationActionLog {
  reservationId: string
  action: 'Submitted' | 'Approved' | 'Rejected' | 'Cancelled'
  by: string
  at: string
}
