import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'
import { controlClasses } from './styles'

export default function Select({ ref, className, error, options = [], id, ...props }) {
  return (
    <div className={cn('relative', className)}>
      <select
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        className={controlClasses(error, 'h-10 appearance-none pr-9')}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
    </div>
  )
}
