import { rooms as mockRooms } from '../mocks/rooms'
import type { Room } from '../types/room'
import { delayMock, isMockApi, requestApi } from './client'

export async function listRooms(): Promise<Room[]> {
  if (!isMockApi) return requestApi<Room[]>('/rooms')
  await delayMock()
  return mockRooms.map((room) => ({ ...room, equipment: [...room.equipment] }))
}
