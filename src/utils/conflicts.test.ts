import { describe, expect, it } from 'vitest'
import type { Reservation } from '../types/reservation'
import { findConflicts } from './conflicts'

const reservation = (overrides: Partial<Reservation> = {}): Reservation => ({
  id: '#UR-TEST',
  applicant: 'Test Applicant',
  department: 'Test Department',
  room: 'Conference Room',
  location: 'Main building',
  date: '2026-12-10',
  time: '10:00 – 12:00',
  priority: 'P3',
  status: 'Approved',
  purpose: 'Test booking',
  notes: '',
  ...overrides,
})

describe('findConflicts', () => {
  it('finds an exact time overlap', () => {
    const existing = reservation()

    expect(findConflicts(existing.room, existing.date, '10:00', '12:00', [existing])).toEqual([existing])
  })

  it('finds partial overlaps', () => {
    const existing = reservation()

    expect(findConflicts(existing.room, existing.date, '11:00', '13:00', [existing])).toEqual([existing])
    expect(findConflicts(existing.room, existing.date, '09:00', '11:00', [existing])).toEqual([existing])
  })

  it('does not count touching interval boundaries as a conflict', () => {
    const existing = reservation()

    expect(findConflicts(existing.room, existing.date, '12:00', '14:00', [existing])).toEqual([])
  })

  it('ignores reservations on a different date or in a different room', () => {
    const otherDate = reservation({ id: '#UR-DATE', date: '2026-12-11' })
    const otherRoom = reservation({ id: '#UR-ROOM', room: 'Seminar Room' })

    expect(findConflicts('Conference Room', '2026-12-10', '10:30', '11:30', [otherDate, otherRoom])).toEqual([])
  })

  it('ignores rejected and cancelled reservations', () => {
    const rejected = reservation({ id: '#UR-REJECTED', status: 'Rejected' })
    const cancelled = reservation({ id: '#UR-CANCELLED', status: 'Cancelled' })

    expect(findConflicts(rejected.room, rejected.date, '10:30', '11:30', [rejected, cancelled])).toEqual([])
  })

  it('includes pending reservations as conflicts', () => {
    const pending = reservation({ status: 'Pending' })

    expect(findConflicts(pending.room, pending.date, '10:30', '11:30', [pending])).toEqual([pending])
  })
})
