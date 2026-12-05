import { createContext } from 'react'
import type { AuthUser } from '../mocks/users'

export type AuthErrorKey = 'loginInvalidCredentials' | 'authStorageError' | 'authSessionInvalid' | 'authApiError'

export type LoginResult = { success: true; user: AuthUser } | { success: false; error: AuthErrorKey }

export interface AuthContextValue {
  user: AuthUser | null
  authLoading: boolean
  authError: AuthErrorKey | null
  login: (email: string, password: string) => Promise<LoginResult>
  logout: () => Promise<AuthErrorKey | null>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
