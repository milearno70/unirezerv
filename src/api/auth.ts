import { demoUsers, rolePriority, type AuthUser, type UserRole } from '../mocks/users'
import { ApiError, delayMock, isMockApi, requestApi, setAccessToken, getAccessToken } from './client'

const SESSION_KEY = 'unirezerv_session_v1'
function mapRole(role: string): UserRole {
  if (role === 'system_admin') return 'superadmin'
  if (role === 'rector') return 'rector'
  if (role === 'vice_rector') return 'vice_rector'
  if (role === 'vice_rector_facilities') return 'vice_rector_facilities'
  if (role === 'dean') return 'dean'
  if (role === 'student_org' || role === 'club') return 'student_org'
  if (role === 'event_coordinator') return 'coordinator'
  if (role === 'sound_operator') return 'sound_operator'
  if (role === 'media_coordinator') return 'media_coordinator'
  if (role === 'room_supervisor') return 'room_supervisor'
  if (role === 'general_supervisor') return 'general_supervisor'
  if (role === 'facilities') return 'facilities'
  return 'department'
}
function toApiUser(user: { fullName: string; email: string; role: string; priority: string | null; department?: string | null; permissions?: string[] }): AuthUser {
  const role = mapRole(user.role)
  const initials = user.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toLocaleUpperCase()
  return { name: user.fullName, email: user.email, initials, department: user.department ?? '', role, priority: (user.priority as AuthUser['priority']) ?? rolePriority[role], systemRole: user.role, permissions: user.permissions ?? [] }
}
function toDemoUser(user: (typeof demoUsers)[number]): AuthUser {
  const { password: _password, ...publicUser } = user
  const permissions = user.role === 'superadmin' ? ['*'] : user.role === 'rector' || user.role === 'vice_rector' ? ['calendar.read.all','reports.read','reservations.approve'] : user.role === 'dean' ? ['calendar.read.unit','reports.read.unit','reservations.approve'] : ['calendar.read.unit']
  return { ...publicUser, priority: rolePriority[user.role], permissions }
}
export async function login(email: string, password: string): Promise<AuthUser> {
  if (!isMockApi) {
    try {
      const response = await requestApi<{ accessToken: string; user: { fullName: string; email: string; role: string; priority: string | null; department?: string; permissions: string[] } }>('/api/auth/login', {
        method: 'POST', body: JSON.stringify({ email: email.trim(), password }),
      })
      setAccessToken(response.accessToken)
      return toApiUser(response.user)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) throw new Error('loginInvalidCredentials')
      throw error
    }
  }
  await delayMock()
  const user = demoUsers.find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase() && candidate.password === password)
  if (!user) throw new Error('loginInvalidCredentials')
  const authUser = toDemoUser(user)
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ email: authUser.email, role: authUser.role })) }
  catch { throw new Error('authStorageError') }
  return authUser
}
export async function logout(): Promise<void> {
  if (!isMockApi) { setAccessToken(null); return }
  await delayMock()
  try { localStorage.removeItem(SESSION_KEY) } catch { throw new Error('authStorageError') }
}
export async function getSession(): Promise<AuthUser | null> {
  if (!isMockApi) {
    if (!getAccessToken()) return null
    try {
      const response = await requestApi<{ user: { name: string; email: string; role: string; priority: string | null; department?: string | null; permissions: string[] } }>('/api/auth/session')
      return toApiUser({ fullName: response.user.name, email: response.user.email, role: response.user.role, priority: response.user.priority, department: response.user.department, permissions: response.user.permissions })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  }
  await delayMock()
  let serialized: string | null
  try { serialized = localStorage.getItem(SESSION_KEY) } catch { throw new Error('authStorageError') }
  if (serialized === null) return null
  let session: unknown
  try { session = JSON.parse(serialized) } catch { throw new Error('authSessionInvalid') }
  if (typeof session !== 'object' || session === null || typeof (session as {email?: unknown}).email !== 'string' || typeof (session as {role?: unknown}).role !== 'string') throw new Error('authSessionInvalid')
  const value = session as {email:string; role:string}
  const user = demoUsers.find((candidate) => candidate.email === value.email && candidate.role === value.role)
  if (!user) throw new Error('authSessionInvalid')
  return toDemoUser(user)
}
