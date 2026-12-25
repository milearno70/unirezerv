export type RoomAvailability = 'free' | 'pending' | 'occupied'

export interface Room {
  id: string
  name: string
  building: string
  location: string
  locationKey: string
  capacity: number | null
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
