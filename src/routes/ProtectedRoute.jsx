import { Navigate, Outlet, useLocation } from 'react-router-dom'
import FullPageLoader from '@/components/layout/FullPageLoader'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from './paths'

export default function ProtectedRoute() {
  const { isAuthenticated, isChecking } = useAuth()
  const location = useLocation()

  if (isChecking) return <FullPageLoader />
  if (!isAuthenticated) return <Navigate to={PATHS.login} replace state={{ from: location }} />
  return <Outlet />
}
