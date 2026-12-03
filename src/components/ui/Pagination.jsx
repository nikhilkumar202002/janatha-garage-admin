import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

function pageList(current, last) {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1)
  const pages = new Set([1, last, current, current - 1, current + 1])
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p))
  if (current >= last - 2) [last - 1, last - 2, last - 3].forEach((p) => pages.add(p))
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b)
  return sorted.flatMap((page, index) => (index > 0 && page - sorted[index - 1] > 1 ? ['…', page] : [page]))
}

export default function Pagination({ meta, onPageChange, className }) {
  if (!meta || meta.total === 0) return null
  const { current_page: current, last_page: last, from, to, total } = meta
  const itemClass = 'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-[13px] font-medium transition-colors'

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-col items-center justify-between gap-3 border-t border-zinc-100 px-5 py-3 sm:flex-row', className)}
    >
      <p className="text-[13px] text-zinc-500">
        Showing <span className="font-medium text-zinc-800">{from}</span>–<span className="font-medium text-zinc-800">{to}</span> of{' '}
        <span className="font-medium text-zinc-800">{total}</span>
      </p>
      {last > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={cn(itemClass, 'text-zinc-600 hover:bg-zinc-100 disabled:pointer-events-none disabled:opacity-40')}
            onClick={() => onPageChange(current - 1)}
            disabled={current <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>
          {pageList(current, last).map((page, index) =>
            page === '…' ? (
              <span key={`gap-${index}`} className="px-1 text-zinc-400">
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={page === current ? 'page' : undefined}
                className={cn(itemClass, page === current ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100')}
              >
                {page}
              </button>
            ),
          )}
          <button
            type="button"
            className={cn(itemClass, 'text-zinc-600 hover:bg-zinc-100 disabled:pointer-events-none disabled:opacity-40')}
            onClick={() => onPageChange(current + 1)}
            disabled={current >= last}
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </nav>
  )
}
