import { rooms as mockRooms } from '../mocks/rooms'
import type { Room } from '../types/room'
import { delayMock, isMockApi, requestApi } from './client'

type ApiHall = { id: string; name: string; building?: string | null; floor?: string | null; capacity: number | null; equipment: string[]; isActive?: boolean; isUnderMaintenance?: boolean }
export async function listRooms(): Promise<Room[]> {
  if (!isMockApi) {
    const halls = await requestApi<ApiHall[]>('/api/rooms')
    return halls.filter((hall) => hall.isActive !== false && !hall.isUnderMaintenance).map((hall) => ({
      id: hall.id, name: hall.name, building: hall.building ?? '', location: [hall.building, hall.floor].filter(Boolean).join(' · '),
      locationKey: 'hallDetailsPending', capacity: hall.capacity ?? null, equipment: hall.equipment ?? [], equipmentKey: 'hallEquipmentPending',
    }))
  }
  await delayMock()
  return mockRooms.map((room) => ({ ...room, equipment: [...room.equipment] }))
}
