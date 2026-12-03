import { Globe } from 'lucide-react'
import { env } from '@/config/env'

const truncate = (text, max) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text)

/** Approximates a Google desktop search result for the given metadata. */
export default function SearchPreview({ title, description, path = '/', fallbackTitle = 'Page title', fallbackDescription }) {
  const url = new URL(env.publicSiteUrl)
  const crumbs = [url.hostname, ...`${url.pathname}${path}`.split('/').filter(Boolean)]
  const shownTitle = title?.trim() || fallbackTitle
  const shownDescription =
    description?.trim() || fallbackDescription || 'Add a meta description to control the text Google shows below your page title.'

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4" aria-label="Google search result preview">
      <div className="flex items-center gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50">
          <Globe className="size-3.5 text-zinc-500" aria-hidden="true" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[14px] text-[#202124]">Janatha Garage</p>
          <p className="truncate text-[12px] text-[#4d5156]">{crumbs.join(' › ')}</p>
        </div>
      </div>
      <p className={`mt-2 text-[20px] leading-[1.3] ${title?.trim() ? 'text-[#1a0dab]' : 'text-zinc-400'} break-words`}>{truncate(shownTitle, 62)}</p>
      <p className={`mt-1 text-[14px] leading-[1.58] ${description?.trim() ? 'text-[#4d5156]' : 'text-zinc-400'} break-words`}>
        {truncate(shownDescription, 160)}
      </p>
    </div>
  )
}
