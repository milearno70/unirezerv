import { reservations } from './reservations'
import type { CalendarReservation, Room } from '../types/room'

export type { CalendarReservation, Room, RoomAvailability } from '../types/room'

const hallNames = [
  'Rektorluq akt zalı',
  'Konfrans zalı',
  'Tempus',
  'Yeni korpus akt zalı',
  'IIF Abşeron zalı',
  'IIF akt zalı',
  'Texnopark iclas otağı',
  'Klub iclas otağı',
]

export const rooms: Room[] = hallNames.map((name, index) => ({
  id: `bmu-hall-${index + 1}`,
  name,
  building: '',
  location: '',
  locationKey: 'hallDetailsPending',
  capacity: null,
  equipment: [],
  equipmentKey: 'hallEquipmentPending',
}))

export const calendarReservations: CalendarReservation[] = reservations.map((reservation) => {
  const [start = '', end = ''] = reservation.time.split(' – ')
  return {
    room: reservation.room,
    date: reservation.date,
    start,
    end,
    status: reservation.status,
  }
})
