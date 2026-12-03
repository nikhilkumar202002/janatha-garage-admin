import { useCallback, useEffect, useMemo, useState } from 'react'
import { authService } from '@/services/authService'
import { onUnauthorized } from '@/services/api/axios'
import { tokenStorage } from '@/services/api/tokenStorage'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (tokenStorage.get() ? 'checking' : 'guest'))

  // Restore an existing session on first load.
  useEffect(() => {
    const token = tokenStorage.get()
    if (!token) return
    let active = true
    authService
      .me(token)
      .then((currentUser) => {
        if (!active) return
        setUser(currentUser)
        setStatus('authenticated')
      })
      .catch(() => {
        if (!active) return
        tokenStorage.clear()
        setStatus('guest')
      })
    return () => {
      active = false
    }
  }, [])

  // Any 401 from the API ends the session.
  useEffect(
    () =>
      onUnauthorized(() => {
        setUser(null)
        setStatus('guest')
      }),
    [],
  )

  const login = useCallback(async (credentials) => {
    const { token, user: currentUser } = await authService.login(credentials)
    tokenStorage.set(token)
    setUser(currentUser)
    setStatus('authenticated')
    return currentUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // The local session is cleared regardless of the API response.
    } finally {
      tokenStorage.clear()
      setUser(null)
      setStatus('guest')
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated',
      isChecking: status === 'checking',
      login,
      logout,
    }),
    [user, status, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
