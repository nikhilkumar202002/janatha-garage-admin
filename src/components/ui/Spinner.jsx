import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

export default function Spinner({ className, label }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <Loader2 className={cn('size-4 animate-spin', className)} aria-hidden="true" />
      <span className={label ? '' : 'sr-only'}>{label || 'Loading'}</span>
    </span>
  )
}
