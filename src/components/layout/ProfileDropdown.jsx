import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useClickOutside } from '@/hooks/useClickOutside'
import { PATHS } from '@/routes/paths'
import { initials } from '@/utils/format'

export default function ProfileDropdown({ onRequestLogout }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)

  const itemClass = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-zinc-700 transition-colors hover:bg-zinc-100'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg py-1 pr-2 pl-1 transition-colors hover:bg-zinc-100"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white">
          {initials(user?.name)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-36 truncate text-[13px] leading-tight font-medium text-zinc-900">{user?.name}</span>
          <span className="block text-xs leading-tight text-zinc-500">{user?.role ?? 'Administrator'}</span>
        </span>
        <ChevronDown className="hidden size-4 text-zinc-400 sm:block" aria-hidden="true" />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-2 w-60 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg shadow-zinc-900/5">
          <div className="border-b border-zinc-100 px-2.5 pt-1.5 pb-2.5">
            <p className="truncate text-[13px] font-medium text-zinc-900">{user?.name}</p>
            <p className="truncate text-xs text-zinc-500">{user?.email}</p>
          </div>
          <div className="pt-1.5">
            <Link to={PATHS.profile} role="menuitem" className={itemClass} onClick={close}>
              <UserRound className="size-4 text-zinc-500" aria-hidden="true" />
              Profile
            </Link>
            <button
              type="button"
              role="menuitem"
              className={`${itemClass} text-red-600 hover:bg-red-50`}
              onClick={() => {
                close()
                onRequestLogout()
              }}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
