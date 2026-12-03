import { Navigate, Outlet, useLocation } from 'react-router-dom'
import FullPageLoader from '@/components/layout/FullPageLoader'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from './paths'

export default function ProtectedRoute() {
  const { isAuthenticated, isChecking, signOutReason } = useAuth()
  const location = useLocation()

  // Nothing protected renders until the stored session has been verified.
  if (isChecking) return <FullPageLoader />
  if (!isAuthenticated) {
    // After an explicit logout or password change, signing in again lands on the
    // dashboard; after an expired session (or a deep link) it returns here.
    const keepLocation = signOutReason !== 'logout' && signOutReason !== 'password-changed'
    return <Navigate to={PATHS.login} replace state={keepLocation ? { from: location } : undefined} />
  }
  return <Outlet />
}
