import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { queryKeys } from '@/queries/queryKeys'
import { onUnauthorized } from '@/services/api/axios'
import { tokenStorage } from '@/services/api/tokenStorage'
import { authService } from '@/services/authService'
import { AuthContext } from './auth-context'

/**
 * Session state for the admin panel.
 *
 * The Sanctum token is persisted (see services/api/tokenStorage.js for the
 * XSS trade-off), so on load the stored token is verified with GET /auth/me
 * before any protected page renders. Until then status is 'checking' and the
 * route guards show a full-page loader.
 *
 * status:        'checking' | 'authenticated' | 'guest'
 * signOutReason: why the last session ended: 'expired' keeps the requested
 *                page so the admin returns to it after signing in again;
 *                'logout' and 'password-changed' always land on the dashboard.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (tokenStorage.get() ? 'checking' : 'guest'))
  const [signOutReason, setSignOutReason] = useState(null)
  const statusRef = useRef(status)
  useEffect(() => {
    statusRef.current = status
  }, [status])

  const endSession = useCallback(
    (reason) => {
      tokenStorage.clear()
      // Drop every cached response so nothing from this session is shown to the next one.
      queryClient.clear()
      setUser(null)
      setSignOutReason(reason)
      setStatus('guest')
    },
    [queryClient],
  )

  const startSession = useCallback(
    (currentUser) => {
      queryClient.setQueryData(queryKeys.auth.me, currentUser)
      setUser(currentUser)
      setSignOutReason(null)
      setStatus('authenticated')
    },
    [queryClient],
  )

  const verifySession = useCallback(
    (signal) =>
      queryClient
        .fetchQuery({
          queryKey: queryKeys.auth.me,
          queryFn: () => authService.me({ signal, skipAuthHandling: true }),
          staleTime: 0,
          retry: false,
        })
        .then(startSession),
    [queryClient, startSession],
  )

  // Verify a stored token on first load.
  useEffect(() => {
    if (!tokenStorage.get()) return
    const controller = new AbortController()
    verifySession(controller.signal).catch((error) => {
      if (controller.signal.aborted) return
      // Only a rejected token ends the session. A network failure keeps the
      // token and shows the login page with a message; signing in again or
      // reloading once the API is reachable restores the session.
      const rejected = error?.response?.status === 401 || error?.response?.status === 419
      if (rejected) endSession('expired')
      else {
        setStatus('guest')
        toast.error('Unable to reach the server to verify your session.', { id: 'session-check-failed' })
      }
    })
    return () => controller.abort()
  }, [verifySession, endSession])

  // Another tab signed out (or in): follow it.
  useEffect(
    () =>
      tokenStorage.subscribe((token) => {
        if (!token && statusRef.current === 'authenticated') endSession('logout')
        else if (token && statusRef.current !== 'authenticated') {
          setStatus('checking')
          verifySession().catch(() => endSession('expired'))
        }
      }),
    [endSession, verifySession],
  )

  // An unexpected 401 from any request ends the session; ProtectedRoute then
  // redirects to the login page.
  useEffect(
    () =>
      onUnauthorized(() => {
        if (statusRef.current !== 'authenticated') return
        toast.error('Your session has expired. Please sign in again.', { id: 'session-expired' })
        endSession('expired')
      }),
    [endSession],
  )

  const login = useCallback(
    async (credentials) => {
      const { token, expiresAt, user: loginUser } = await authService.login(credentials)
      tokenStorage.set(token, expiresAt)
      try {
        const currentUser = loginUser ?? (await authService.me({ skipAuthHandling: true }))
        startSession(currentUser)
        return currentUser
      } catch (error) {
        endSession(null)
        throw error
      }
    },
    [startSession, endSession],
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // The local session is cleared regardless of the API response.
    } finally {
      endSession('logout')
    }
  }, [endSession])

  const updateProfile = useCallback(
    async (values) => {
      const updated = await authService.updateProfile(values)
      const next = { ...user, ...(updated && typeof updated === 'object' ? updated : values) }
      queryClient.setQueryData(queryKeys.auth.me, next)
      setUser(next)
      return next
    },
    [user, queryClient],
  )

  // The API revokes every token of the user after a password change.
  const changePassword = useCallback(
    async (values) => {
      await authService.changePassword(values)
      endSession('password-changed')
    },
    [endSession],
  )

  const value = useMemo(
    () => ({
      user,
      status,
      signOutReason,
      isAuthenticated: status === 'authenticated',
      isChecking: status === 'checking',
      login,
      logout,
      updateProfile,
      changePassword,
    }),
    [user, status, signOutReason, login, logout, updateProfile, changePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
