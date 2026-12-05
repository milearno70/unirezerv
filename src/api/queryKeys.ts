import type { QueryClient } from '@tanstack/react-query'

export const queryKeys = {
  reservations: ['reservations'] as const,
  reservation: (id: string) => ['reservations', id] as const,
  rooms: ['rooms'] as const,
  reservationLog: ['reservationLog'] as const,
  session: ['auth', 'session'] as const,
}

export async function invalidateReservationData(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.reservations }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reservationLog }),
  ])
}
