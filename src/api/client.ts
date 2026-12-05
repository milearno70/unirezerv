const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? ''

export const isMockApi = configuredBaseUrl.length === 0

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, path: string) {
    super(status === 501 ? `Not implemented: ${path}` : `API request failed (${status}): ${path}`)
    this.status = status
  }
}

export function delayMock(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 200))
}

export async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  if (isMockApi) throw new Error('API base URL is not configured')

  const headers = new Headers(init?.headers)
  headers.set('Accept', 'application/json')
  if (init?.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const response = await fetch(`${configuredBaseUrl.replace(/\/+$/, '')}${path}`, {
    ...init,
    headers,
  })

  if (!response.ok) throw new ApiError(response.status, path)

  return (await response.json()) as T
}
