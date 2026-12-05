import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSession, login as loginApi, logout as logoutApi } from '../api/auth'
import { queryKeys } from '../api/queryKeys'
import { AuthContext } from './context'
import type { AuthErrorKey, LoginResult } from './context'

function getAuthError(error: unknown): AuthErrorKey {
  const message = error instanceof Error ? error.message : ''
  if (
    message === 'loginInvalidCredentials' ||
    message === 'authStorageError' ||
    message === 'authSessionInvalid' ||
    message === 'authApiError'
  ) {
    return message
  }
  return 'authApiError'
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState<AuthErrorKey | null>(null)
  const sessionQuery = useQuery({
    queryKey: queryKeys.session,
    queryFn: getSession,
    retry: false,
    staleTime: Infinity,
  })

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => loginApi(email, password),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.session })
    },
    onSuccess: (user) => {
      setActionError(null)
      queryClient.setQueryData(queryKeys.session, user)
    },
  })

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.session })
    },
    onSuccess: () => {
      setActionError(null)
      queryClient.setQueryData(queryKeys.session, null)
    },
  })

  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      const user = await loginMutation.mutateAsync({ email, password })
      return { success: true, user }
    } catch (error) {
      const authError = getAuthError(error)
      setActionError(authError)
      return { success: false, error: authError }
    }
  }

  const logout = async (): Promise<AuthErrorKey | null> => {
    try {
      await logoutMutation.mutateAsync()
      return null
    } catch (error) {
      const authError = getAuthError(error)
      setActionError(authError)
      return authError
    }
  }

  useEffect(() => {
    const syncSession = (event: StorageEvent) => {
      if (event.key === null || event.key === 'unirezerv_session_v1') {
        void queryClient.invalidateQueries({ queryKey: queryKeys.session })
      }
    }
    window.addEventListener('storage', syncSession)
    return () => window.removeEventListener('storage', syncSession)
  }, [queryClient])

  const authError = actionError ?? (sessionQuery.error ? getAuthError(sessionQuery.error) : null)
  const value = {
    user: sessionQuery.data ?? null,
    authLoading: sessionQuery.isPending,
    authError,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
