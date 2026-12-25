import { addReservation, approveReservation as approveMockReservation, cancelReservation as cancelMockReservation, getReservationLog, getReservations, rejectReservation as rejectMockReservation } from '../mocks/store'
import type { Reservation, ReservationActionLog } from '../types/reservation'
import { delayMock, isMockApi, requestApi } from './client'
import { listRooms } from './rooms'

export type CreateReservationInput = Omit<Reservation, 'id' | 'status'> & { attendeeCount?: number; needsSound?: boolean; needsMedia?: boolean; eventName?: string }
export async function listReservations(): Promise<Reservation[]> {
  if (!isMockApi) return requestApi<Reservation[]>('/api/reservations')
  await delayMock(); return getReservations()
}
export async function getReservation(id: string): Promise<Reservation> {
  if (!isMockApi) {
    const item = (await listReservations()).find((reservation) => reservation.id === id)
    if (!item) throw new Error(`Reservation ${id} was not found`)
    return item
  }
  await delayMock()
  const item = getReservations().find((reservation) => reservation.id === id)
  if (!item) throw new Error(`Reservation ${id} was not found`)
  return item
}
export async function createReservation(input: CreateReservationInput): Promise<Reservation> {
  if (!isMockApi) {
    const room = (await listRooms()).find((item) => item.name === input.room)
    if (!room) throw new Error('Selected hall was not found')
    const [startTime, endTime] = input.time.split(' – ')
    return requestApi<Reservation>('/api/reservations', {
      method: 'POST',
      body: JSON.stringify({
        hallId: room.id, eventName: input.eventName?.trim() || input.purpose, purpose: input.purpose,
        date: input.date, startTime, endTime, attendeeCount: input.attendeeCount ?? 1,
        needsSound: input.needsSound ?? false, needsMedia: input.needsMedia ?? false, notes: input.notes,
      }),
    }).then(async () => {
      const rows = await listReservations()
      return rows.sort((a,b) => b.id.localeCompare(a.id))[0]
    })
  }
  await delayMock()
  const existing = getReservations()
  const nextNumber = existing.reduce((highest, item) => { const match = /^#UR-(\d+)$/.exec(item.id); return match ? Math.max(highest, Number(match[1])) : highest }, 0) + 1
  const reservation: Reservation = { ...input, id: `#UR-${nextNumber}`, status: 'Pending' }
  addReservation(reservation); return reservation
}
export async function approveReservation(id: string, by: string): Promise<Reservation> { return updateReservation(id, by, 'approve') }
export async function rejectReservation(id: string, by: string): Promise<Reservation> { return updateReservation(id, by, 'reject') }
export async function cancelReservation(id: string, by: string): Promise<Reservation> { return updateReservation(id, by, 'cancel') }
export async function listLog(): Promise<ReservationActionLog[]> {
  if (!isMockApi) return requestApi<ReservationActionLog[]>('/api/reservation-log')
  await delayMock(); return getReservationLog()
}
async function updateReservation(id: string, by: string, action: 'approve' | 'reject' | 'cancel'): Promise<Reservation> {
  if (!isMockApi) {
    const path = action === 'cancel' ? `/api/reservations/${encodeURIComponent(id)}/cancel` : `/api/reservations/${encodeURIComponent(id)}/decision`
    await requestApi<unknown>(path, { method: 'POST', body: JSON.stringify(action === 'cancel' ? { decision: 'cancel', reason: by } : { decision: action, reason: by }) })
    return getReservation(id)
  }
  await delayMock()
  const rows = action === 'approve' ? approveMockReservation(id, by) : action === 'reject' ? rejectMockReservation(id, by) : cancelMockReservation(id, by)
  const updated = rows.find((item) => item.id === id)
  if (!updated) throw new Error(`Reservation ${id} was not found`)
  return updated
}
