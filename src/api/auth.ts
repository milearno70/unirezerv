import { demoUsers, rolePriority } from '../mocks/users'
import type { AuthUser, UserRole } from '../mocks/users'
import { ApiError, delayMock, isMockApi, requestApi } from './client'

const SESSION_KEY = 'unirezerv_session_v1'
const USER_ROLES: UserRole[] = ['rector', 'vice_rector', 'dean', 'department', 'student_org', 'superadmin']

function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.some((role) => role === value)
}

function isSession(value: unknown): value is { email: string; role: UserRole } {
  if (typeof value !== 'object' || value === null) return false
  const session = value as { email?: unknown; role?: unknown }
  return typeof session.email === 'string' && isUserRole(session.role)
}

function toAuthUser(user: (typeof demoUsers)[number]): AuthUser {
  const { password: _password, ...publicUser } = user
  return { ...publicUser, priority: rolePriority[user.role] }
}

export async function login(email: string, password: string): Promise<AuthUser> {
  if (!isMockApi) {
    try {
      const response = await requestApi<{ user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      return response.user
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) throw new Error('loginInvalidCredentials')
      throw error
    }
  }

  await delayMock()
  const user = demoUsers.find(
    (candidate) =>
      candidate.email.toLowerCase() === email.trim().toLowerCase() && candidate.password === password,
  )
  if (!user) throw new Error('loginInvalidCredentials')

  const authUser = toAuthUser(user)
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email: authUser.email, role: authUser.role }))
  } catch {
    throw new Error('authStorageError')
  }
  return authUser
}

export async function logout(): Promise<void> {
  if (!isMockApi) {
    await requestApi<{ success: boolean }>('/auth/logout', { method: 'POST' })
    return
  }

  await delayMock()
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    throw new Error('authStorageError')
  }
}

export async function getSession(): Promise<AuthUser | null> {
  if (!isMockApi) {
    const response = await requestApi<{ user: AuthUser | null }>('/auth/session')
    return response.user
  }

  await delayMock()
  let serialized: string | null
  try {
    serialized = localStorage.getItem(SESSION_KEY)
  } catch {
    throw new Error('authStorageError')
  }
  if (serialized === null) return null

  let session: unknown
  try {
    session = JSON.parse(serialized)
  } catch {
    throw new Error('authSessionInvalid')
  }
  if (!isSession(session)) throw new Error('authSessionInvalid')

  const user = demoUsers.find((candidate) => candidate.email === session.email && candidate.role === session.role)
  if (!user) throw new Error('authSessionInvalid')
  return toAuthUser(user)
}
