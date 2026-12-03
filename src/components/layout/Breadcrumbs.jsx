import { ChevronRight } from 'lucide-react'
import { Link, useMatches } from 'react-router-dom'

export default function Breadcrumbs() {
  const crumbs = useMatches()
    .map((match) => match.handle?.crumb)
    .filter(Boolean)

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          return (
            <li key={`${crumb.label}-${index}`} className={`flex min-w-0 items-center gap-1.5 ${last ? '' : 'hidden sm:flex'}`}>
              {index > 0 && <ChevronRight className="hidden size-3.5 shrink-0 text-zinc-400 sm:block" aria-hidden="true" />}
              {last || !crumb.to ? (
                <span className="truncate font-medium text-zinc-900" aria-current={last ? 'page' : undefined}>
                  {crumb.label}
                </span>
              ) : (
                <Link to={crumb.to} className="truncate text-zinc-500 transition-colors hover:text-zinc-900">
                  {crumb.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
