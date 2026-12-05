import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  addReservation,
  approveReservation,
  cancelReservation,
  getReservationLog,
  getReservations,
  rejectReservation,
} from './store'
import type { Reservation, ReservationStatus } from '../types/reservation'

const STORAGE_KEY = 'unirezerv_state_v1'
const ACTIVITY = 'Test Admin'

function createLocalStorage(): Storage {
  const values = new Map<string, string>()

  return {
    get length() {
      return values.size
    },
    clear() {
      values.clear()
    },
    getItem(key) {
      return values.get(String(key)) ?? null
    },
    key(index) {
      return Array.from(values.keys())[index] ?? null
    },
    removeItem(key) {
      values.delete(String(key))
    },
    setItem(key, value) {
      values.set(String(key), String(value))
    },
  }
}

const pendingReservation = (id = '#UR-TEST'): Reservation => ({
  id,
  applicant: 'Test Applicant',
  department: 'Test Department',
  room: 'Conference Room',
  location: 'Main building',
  date: '2026-12-10',
  time: '10:00 – 12:00',
  priority: 'P3',
  status: 'Pending',
  purpose: 'Test booking',
  notes: '',
})

const testStorage = createLocalStorage()

beforeEach(() => {
  vi.stubGlobal('localStorage', testStorage)
  localStorage.clear()
})

afterAll(() => {
  vi.unstubAllGlobals()
})

describe('reservation store', () => {
  it('adds and persists a reservation and logs its submission', () => {
    const added = pendingReservation()

    const result = addReservation(added)

    expect(result[0]).toEqual(added)
    expect(getReservations()[0]).toEqual(added)
    const [logEntry] = getReservationLog()
    expect(logEntry).toMatchObject({
      reservationId: added.id,
      action: 'Submitted',
      by: added.applicant,
    })
    expect(Number.isNaN(Date.parse(logEntry.at))).toBe(false)
  })

  it.each([
    ['approves', approveReservation, 'Approved'],
    ['rejects', rejectReservation, 'Rejected'],
    ['cancels', cancelReservation, 'Cancelled'],
  ] as const)(
    '%s a pending reservation and records the action',
    (_description, updateStatus, status: ReservationStatus) => {
      const reservation = pendingReservation()
      localStorage.setItem(STORAGE_KEY, JSON.stringify([reservation]))

      const result = updateStatus(reservation.id, ACTIVITY)

      expect(result).toEqual([{ ...reservation, status }])
      expect(getReservations()).toEqual([{ ...reservation, status }])
      const [logEntry] = getReservationLog()
      expect(logEntry).toMatchObject({
        reservationId: reservation.id,
        action: status,
        by: ACTIVITY,
      })
      expect(Number.isNaN(Date.parse(logEntry.at))).toBe(false)
    },
  )
})
