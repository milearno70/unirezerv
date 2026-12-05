import { reservations } from './reservations'
import { mockAdmin, mockUser } from './users'
import type { Reservation } from '../types/reservation'

const STORAGE_KEY = 'unirezerv_state_v1'
const LOG_STORAGE_KEY = 'unirezerv_action_log_v1'
const STATUSES = ['Approved', 'Pending', 'Rejected', 'Cancelled']
const PRIORITIES = ['P1', 'P2', 'P3', 'P4', 'P5']
const storeSubscribers = new Set<() => void>()
let storeVersion = 0
let listeningForStorageChanges = false

export interface ReservationActionLog {
  reservationId: string
  action: 'Submitted' | 'Approved' | 'Rejected' | 'Cancelled'
  by: string
  at: string
}

export function subscribeToStore(subscriber: () => void): () => void {
  storeSubscribers.add(subscriber)
  if (!listeningForStorageChanges) {
    window.addEventListener('storage', handleStorageChange)
    listeningForStorageChanges = true
  }

  return () => {
    storeSubscribers.delete(subscriber)
    if (storeSubscribers.size === 0 && listeningForStorageChanges) {
      window.removeEventListener('storage', handleStorageChange)
      listeningForStorageChanges = false
    }
  }
}

export function getStoreVersion(): number {
  return storeVersion
}

function handleStorageChange(event: StorageEvent) {
  if (event.key === null || event.key === STORAGE_KEY || event.key === LOG_STORAGE_KEY) {
    notifyStoreSubscribers()
  }
}

function notifyStoreSubscribers() {
  storeVersion += 1
  storeSubscribers.forEach((subscriber) => subscriber())
}

function isReservation(value: unknown): value is Reservation {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Partial<Reservation>
  return (
    typeof item.id === 'string' &&
    typeof item.applicant === 'string' &&
    typeof item.department === 'string' &&
    typeof item.room === 'string' &&
    typeof item.location === 'string' &&
    typeof item.date === 'string' &&
    typeof item.time === 'string' &&
    typeof item.priority === 'string' &&
    PRIORITIES.includes(item.priority) &&
    typeof item.status === 'string' &&
    STATUSES.includes(item.status) &&
    typeof item.purpose === 'string' &&
    typeof item.notes === 'string'
  )
}

export function getReservations(): Reservation[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return [...reservations]

  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed) || !parsed.every(isReservation)) {
    throw new Error('Stored reservation data is invalid')
  }
  return parsed.length ? parsed : [...reservations]
}

export function getPendingReservationCount(applicant?: string): number {
  return getReservations().filter(
    (reservation) =>
      reservation.status === 'Pending' && (applicant === undefined || reservation.applicant === applicant),
  ).length
}

export function addReservation(reservation: Reservation): Reservation[] {
  const updatedReservations = [reservation, ...getReservations()]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReservations))
  appendReservationLog({
    reservationId: reservation.id,
    action: 'Submitted',
    by: reservation.applicant,
    at: new Date().toISOString(),
  })
  notifyStoreSubscribers()
  return updatedReservations
}

export function cancelReservation(id: string): Reservation[] {
  return updateReservationStatus(id, 'Cancelled', mockUser.name)
}

export function approveReservation(id: string): Reservation[] {
  return updateReservationStatus(id, 'Approved', mockAdmin.name)
}

export function rejectReservation(id: string): Reservation[] {
  return updateReservationStatus(id, 'Rejected', mockAdmin.name)
}

export function getReservationLog(): ReservationActionLog[] {
  const raw = localStorage.getItem(LOG_STORAGE_KEY)
  if (raw === null) return []

  const parsed: unknown = JSON.parse(raw)
  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.reservationId === 'string' &&
        (item.action === 'Submitted' ||
          item.action === 'Approved' ||
          item.action === 'Rejected' ||
          item.action === 'Cancelled') &&
        typeof item.by === 'string' &&
        typeof item.at === 'string',
    )
  ) {
    throw new Error('Stored reservation log is invalid')
  }
  return parsed
}

function updateReservationStatus(
  id: string,
  status: Exclude<ReservationActionLog['action'], 'Submitted'>,
  by: string,
): Reservation[] {
  const existingReservations = getReservations()
  const reservation = existingReservations.find((item) => item.id === id)
  if (!reservation) throw new Error(`Reservation ${id} was not found`)
  if (reservation.status !== 'Pending') throw new Error(`Reservation ${id} is not pending`)

  const updatedReservations = existingReservations.map((item) =>
    item.id === id ? { ...item, status } : item,
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReservations))
  appendReservationLog({ reservationId: id, action: status, by, at: new Date().toISOString() })
  notifyStoreSubscribers()
  return updatedReservations
}

function appendReservationLog(entry: ReservationActionLog) {
  const updatedLog = [entry, ...getReservationLog()]
  localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(updatedLog))
}
