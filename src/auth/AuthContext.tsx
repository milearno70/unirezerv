import { useCallback, useEffect, useMemo, useState } from 'react'
import { demoUsers, rolePriority } from '../mocks/users'
import type { AuthUser, UserRole } from '../mocks/users'
import { AuthContext } from './context'
import type { AuthErrorKey, LoginResult } from './context'

const SESSION_KEY = 'unirezerv_session_v1'
const userRoles: UserRole[] = ['rector', 'vice_rector', 'dean', 'department', 'student_org', 'superadmin']

function isUserRole(value: unknown): value is UserRole {
  return userRoles.some((role) => role === value)
}

type SessionState = {
  user: AuthUser | null
  error: AuthErrorKey | null
}

function isSession(value: unknown): value is { email: string; role: UserRole } {
  if (typeof value !== 'object' || value === null) return false
  const session = value as { email?: unknown; role?: unknown }
  return (
    typeof session.email === 'string' &&
    isUserRole(session.role)
  )
}

function toAuthUser(user: (typeof demoUsers)[number]): AuthUser {
  const { password: _password, ...publicUser } = user
  return { ...publicUser, priority: rolePriority[user.role] }
}

function readStoredSession(): SessionState {
  let serialized: string | null
  try {
    serialized = localStorage.getItem(SESSION_KEY)
  } catch {
    return { user: null, error: 'authStorageError' }
  }
  if (serialized === null) return { user: null, error: null }

  let session: unknown
  try {
    session = JSON.parse(serialized)
  } catch {
    return { user: null, error: 'authSessionInvalid' }
  }
  if (!isSession(session)) return { user: null, error: 'authSessionInvalid' }

  const demoUser = demoUsers.find((candidate) => candidate.email === session.email && candidate.role === session.role)
  return demoUser
    ? { user: toAuthUser(demoUser), error: null }
    : { user: null, error: 'authSessionInvalid' }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionState>(readStoredSession)

  useEffect(() => {
    const syncSession = (event: StorageEvent) => {
      if (event.key === null || event.key === SESSION_KEY) setSession(readStoredSession())
    }
    window.addEventListener('storage', syncSession)
    return () => window.removeEventListener('storage', syncSession)
  }, [])

  const login = useCallback((email: string, password: string): LoginResult => {
    const matchingUser = demoUsers.find(
      (candidate) =>
        candidate.email.toLowerCase() === email.trim().toLowerCase() && candidate.password === password,
    )
    if (!matchingUser) {
      setSession((current) => ({ user: current.user, error: 'loginInvalidCredentials' }))
      return { success: false, error: 'loginInvalidCredentials' }
    }

    const user = toAuthUser(matchingUser)
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email, role: user.role }))
    } catch {
      setSession((current) => ({ user: current.user, error: 'authStorageError' }))
      return { success: false, error: 'authStorageError' }
    }

    setSession({ user, error: null })
    return { success: true, user }
  }, [])

  const logout = useCallback((): AuthErrorKey | null => {
    try {
      localStorage.removeItem(SESSION_KEY)
      setSession({ user: null, error: null })
      return null
    } catch {
      setSession({ user: null, error: 'authStorageError' })
      return 'authStorageError'
    }
  }, [])

  const value = useMemo(
    () => ({ user: session.user, authError: session.error, login, logout }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
