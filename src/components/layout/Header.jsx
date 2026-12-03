import { Menu } from 'lucide-react'
import Breadcrumbs from './Breadcrumbs'
import ProfileDropdown from './ProfileDropdown'

export default function Header({ onOpenMobile, onRequestLogout }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenMobile}
        className="-ml-1 rounded-md p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
        aria-label="Open navigation"
        aria-controls="admin-sidebar"
      >
        <Menu className="size-5" />
      </button>
      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>
      <ProfileDropdown onRequestLogout={onRequestLogout} />
    </header>
  )
}
