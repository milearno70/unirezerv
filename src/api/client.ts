const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? ''
export const isMockApi = configuredBaseUrl.length === 0
const TOKEN_KEY = 'unirezerv_access_token_v1'

export function getAccessToken(): string | null {
  try { return sessionStorage.getItem(TOKEN_KEY) } catch { return null }
}
export function setAccessToken(token: string | null): void {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token)
    else sessionStorage.removeItem(TOKEN_KEY)
  } catch { throw new Error('authStorageError') }
}

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, path: string, message?: string) {
    super(message || (status === 501 ? `Not implemented: ${path}` : `API request failed (${status}): ${path}`))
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
  const token = getAccessToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${configuredBaseUrl.replace(/\/+$/, '')}${path}`, { ...init, headers })
  if (!response.ok) {
    if (response.status === 401 && path !== '/api/auth/login') setAccessToken(null)
    let message: string | undefined
    try { const body = await response.json() as { message?: string; error?: string }; message = body.message ?? body.error } catch { /* response has no JSON body */ }
    throw new ApiError(response.status, path, message)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
