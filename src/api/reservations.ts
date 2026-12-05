import {
  addReservation,
  approveReservation as approveMockReservation,
  cancelReservation as cancelMockReservation,
  getReservationLog,
  getReservations,
  rejectReservation as rejectMockReservation,
} from '../mocks/store'
import type { Reservation, ReservationActionLog } from '../types/reservation'
import { delayMock, isMockApi, requestApi } from './client'

export type CreateReservationInput = Omit<Reservation, 'id' | 'status'>

export async function listReservations(): Promise<Reservation[]> {
  if (!isMockApi) return requestApi<Reservation[]>('/reservations')
  await delayMock()
  return getReservations()
}

export async function getReservation(id: string): Promise<Reservation> {
  if (!isMockApi) return requestApi<Reservation>(`/reservations/${encodeURIComponent(id)}`)
  await delayMock()
  const reservation = getReservations().find((item) => item.id === id)
  if (!reservation) throw new Error(`Reservation ${id} was not found`)
  return reservation
}

export async function createReservation(input: CreateReservationInput): Promise<Reservation> {
  if (!isMockApi) {
    return requestApi<Reservation>('/reservations', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  }

  await delayMock()
  const existingReservations = getReservations()
  const nextNumber = existingReservations.reduce((highest, reservation) => {
    const match = /^#UR-(\d+)$/.exec(reservation.id)
    return match ? Math.max(highest, Number(match[1])) : highest
  }, 0) + 1
  const reservation: Reservation = {
    ...input,
    id: `#UR-${nextNumber}`,
    status: 'Pending',
  }
  addReservation(reservation)
  return reservation
}

export async function approveReservation(id: string, by: string): Promise<Reservation> {
  return updateReservation(id, by, 'approve')
}

export async function rejectReservation(id: string, by: string): Promise<Reservation> {
  return updateReservation(id, by, 'reject')
}

export async function cancelReservation(id: string, by: string): Promise<Reservation> {
  return updateReservation(id, by, 'cancel')
}

export async function listLog(): Promise<ReservationActionLog[]> {
  if (!isMockApi) return requestApi<ReservationActionLog[]>('/reservations/log')
  await delayMock()
  return getReservationLog()
}

async function updateReservation(
  id: string,
  by: string,
  action: 'approve' | 'reject' | 'cancel',
): Promise<Reservation> {
  if (!isMockApi) {
    return requestApi<Reservation>(`/reservations/${encodeURIComponent(id)}/${action}`, {
      method: 'POST',
      body: JSON.stringify({ by }),
    })
  }

  await delayMock()
  const updatedReservations =
    action === 'approve'
      ? approveMockReservation(id, by)
      : action === 'reject'
        ? rejectMockReservation(id, by)
        : cancelMockReservation(id, by)
  const updatedReservation = updatedReservations.find((reservation) => reservation.id === id)
  if (!updatedReservation) throw new Error(`Reservation ${id} was not found`)
  return updatedReservation
}
