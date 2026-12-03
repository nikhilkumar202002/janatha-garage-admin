import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import { ConfirmDialog } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from '@/routes/paths'
import { cn } from '@/utils/cn'

const COLLAPSE_KEY = 'jg_admin_sidebar_collapsed'

export default function AdminLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0')
  }, [collapsed])

  // Scroll to top on page change.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    setLoggingOut(false)
    setConfirmLogout(false)
    toast.success('You have been logged out.')
    navigate(PATHS.login, { replace: true })
  }

  return (
    <div className="min-h-svh">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:shadow">
        Skip to content
      </a>
      <Sidebar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onRequestLogout={() => {
          setMobileOpen(false)
          setConfirmLogout(true)
        }}
      />
      <div className={cn('flex min-h-svh flex-col transition-[padding] duration-200', collapsed ? 'lg:pl-[72px]' : 'lg:pl-64')}>
        <Header onOpenMobile={() => setMobileOpen(true)} onRequestLogout={() => setConfirmLogout(true)} />
        <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Log out of the admin panel?"
        description="You'll need to sign in again to manage blogs and SEO settings."
        confirmLabel="Log out"
        variant="dark"
        isLoading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  )
}
