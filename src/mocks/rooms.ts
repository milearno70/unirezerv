import { reservations } from './reservations'

export type RoomAvailability = 'free' | 'pending' | 'occupied'

export interface Room {
  id: string
  name: string
  building: string
  location: string
  locationKey: string
  capacity: number
  equipment: string[]
  equipmentKey: string
}

export interface CalendarReservation {
  room: string
  date: string
  start: string
  end: string
  status: 'Approved' | 'Pending' | 'Rejected' | 'Cancelled'
}

export const rooms: Room[] = [
  {
    id: 'room-204',
    name: 'Konfrans zalı 204',
    building: 'Əsas korpus',
    location: 'Əsas korpus · 2-ci mərtəbə',
    locationKey: 'loc204',
    capacity: 40,
    equipment: ['Proyektor', 'Səs sistemi', 'Wi-Fi'],
    equipmentKey: 'eq204',
  },
  {
    id: 'room-101',
    name: 'Akt zalı 101',
    building: 'Əsas korpus',
    location: 'Əsas korpus · 1-ci mərtəbə',
    locationKey: 'loc101',
    capacity: 280,
    equipment: ['Səs sistemi', 'Proyektor', 'Səhnə işıqları'],
    equipmentKey: 'eq101',
  },
  {
    id: 'room-305',
    name: 'Laboratoriya 305',
    building: 'Mühəndislik korpusu',
    location: 'Mühəndislik korpusu · 3-cü mərtəbə',
    locationKey: 'loc305',
    capacity: 24,
    equipment: ['Proyektor', '24 iş stansiyası'],
    equipmentKey: 'eq305',
  },
  {
    id: 'room-408',
    name: 'Seminar otağı 408',
    building: 'B korpusu',
    location: 'B korpusu · 4-cü mərtəbə',
    locationKey: 'loc408',
    capacity: 30,
    equipment: ['Ağıllı lövhə', 'Video-konfrans'],
    equipmentKey: 'eq408',
  },
  {
    id: 'room-210',
    name: 'Təlim zalı 210',
    building: 'Mühəndislik korpusu',
    location: 'Mühəndislik korpusu · 2-ci mərtəbə',
    locationKey: 'loc210',
    capacity: 60,
    equipment: ['Proyektor', 'Ağıllı lövhə'],
    equipmentKey: 'eq210',
  },
]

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
