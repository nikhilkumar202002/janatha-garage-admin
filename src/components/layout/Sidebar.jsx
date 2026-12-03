import { ChevronsLeft, ChevronsRight, LogOut, UserRound, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import logo from '@/assets/brand/logo.png'
import mark from '@/assets/brand/mark.png'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { initials } from '@/utils/format'
import { NAV_ITEMS } from './navigation'

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium transition-colors',
          collapsed && 'lg:justify-center lg:px-0',
          isActive ? 'bg-sidebar-active text-white' : 'text-sidebar-text hover:bg-sidebar-hover hover:text-white',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-brand-500" aria-hidden="true" />}
          <Icon className={cn('size-[18px] shrink-0', isActive ? 'text-brand-400' : 'text-zinc-500 group-hover:text-zinc-300')} aria-hidden="true" />
          <span className={cn('truncate', collapsed && 'lg:sr-only')}>{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile, onRequestLogout }) {
  const { user } = useAuth()

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn('fixed inset-0 z-40 bg-zinc-950/50 transition-opacity lg:hidden', mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        id="admin-sidebar"
        aria-label="Main navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar transition-[transform,width] duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
          collapsed ? 'lg:w-[72px]' : 'lg:w-64',
        )}
      >
        {/* Brand */}
        <div className={cn('flex h-16 shrink-0 items-center border-b border-sidebar-border px-4', collapsed && 'lg:justify-center lg:px-0')}>
          <NavLink to={PATHS.dashboard} onClick={onCloseMobile} className="flex min-w-0 items-center" aria-label="Janatha Garage admin home">
            <span className={cn(collapsed && 'lg:hidden')}>
              <img src={logo} alt="Janatha Garage" className="h-9 w-auto" />
            </span>
            <img src={mark} alt="Janatha Garage" className={cn('hidden size-9', collapsed && 'lg:block')} />
          </NavLink>
          <button
            type="button"
            onClick={onCloseMobile}
            className="ml-auto rounded-md p-1.5 text-zinc-400 hover:bg-sidebar-hover hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className={cn('mb-2 px-3 text-[11px] font-medium tracking-wider text-zinc-500 uppercase', collapsed && 'lg:sr-only')}>Content</p>
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onCloseMobile} />
          ))}
        </nav>

        {/* Account */}
        <div className="shrink-0 space-y-1 border-t border-sidebar-border px-3 py-3">
          <NavItem item={{ label: 'Profile', to: PATHS.profile, icon: UserRound }} collapsed={collapsed} onNavigate={onCloseMobile} />
          <button
            type="button"
            onClick={onRequestLogout}
            title={collapsed ? 'Log out' : undefined}
            className={cn(
              'group flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium text-sidebar-text transition-colors hover:bg-sidebar-hover hover:text-white',
              collapsed && 'lg:justify-center lg:px-0',
            )}
          >
            <LogOut className="size-[18px] shrink-0 text-zinc-500 group-hover:text-zinc-300" aria-hidden="true" />
            <span className={cn(collapsed && 'lg:sr-only')}>Log out</span>
          </button>

          <div className={cn('mt-2 flex items-center gap-3 rounded-lg px-3 py-2', collapsed && 'lg:hidden')}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-white">
              {initials(user?.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-white">{user?.name}</p>
              <p className="truncate text-xs text-zinc-500">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleCollapsed}
            className="mt-1 hidden h-9 w-full items-center justify-center gap-2 rounded-lg text-xs font-medium text-zinc-500 transition-colors hover:bg-sidebar-hover hover:text-zinc-200 lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            aria-controls="admin-sidebar"
          >
            {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
            <span className={cn(collapsed && 'sr-only')}>Collapse</span>
          </button>
        </div>
      </aside>
    </>
  )
}
