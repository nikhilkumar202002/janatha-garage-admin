import { Navigate, Outlet, useLocation } from 'react-router-dom'
import FullPageLoader from '@/components/layout/FullPageLoader'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from './paths'

/**
 * Pages only for signed-out users (login). Once signed in, the user is sent
 * back to the page that required authentication, or to the dashboard.
 */
export default function GuestRoute() {
  const { isAuthenticated, isChecking } = useAuth()
  const location = useLocation()
  if (isChecking) return <FullPageLoader />
  if (isAuthenticated) {
    const from = location.state?.from
    const target = from && from.pathname !== PATHS.login ? `${from.pathname}${from.search ?? ''}` : PATHS.dashboard
    return <Navigate to={target} replace />
  }
  return <Outlet />
}
