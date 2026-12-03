import { cn } from '@/utils/cn'
import { getLengthStatus } from '@/utils/seo'

const STATUS = {
  empty: { text: 'text-zinc-400', bar: 'bg-zinc-300', label: 'Not set' },
  short: { text: 'text-amber-600', bar: 'bg-amber-400', label: 'Too short' },
  good: { text: 'text-emerald-600', bar: 'bg-emerald-500', label: 'Good length' },
  long: { text: 'text-red-600', bar: 'bg-red-500', label: 'Too long' },
}

export default function CharacterCounter({ length, limits, id, showBar = true }) {
  const status = getLengthStatus(length, limits)
  const style = STATUS[status]
  const percent = Math.min(100, (length / limits.max) * 100)
  return (
    <div id={id} className="space-y-1.5" aria-live="polite">
      {showBar && (
        <div className="relative h-1.5 overflow-hidden rounded-full bg-zinc-100">
          <div className={cn('h-full rounded-full transition-all', style.bar)} style={{ width: `${percent}%` }} />
        </div>
      )}
      <div className="flex items-center justify-between text-xs">
        <span className={cn('font-medium', style.text)}>{style.label}</span>
        <span className="text-zinc-500 tabular-nums">
          <span className={cn('font-medium', style.text)}>{length}</span> / {limits.max} · recommended {limits.min}–{limits.max}
        </span>
      </div>
    </div>
  )
}
