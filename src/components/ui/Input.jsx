import { cn } from '@/utils/cn'
import { controlClasses } from './styles'

export default function Input({ ref, className, error, leftIcon: LeftIcon, rightSlot, id, ...props }) {
  const describedBy = error && id ? `${id}-error` : undefined
  if (!LeftIcon && !rightSlot) {
    return (
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={controlClasses(error, cn('h-10', className))}
        {...props}
      />
    )
  }
  return (
    <div className="relative">
      {LeftIcon && (
        <LeftIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
      )}
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={controlClasses(error, cn('h-10', LeftIcon && 'pl-9', rightSlot && 'pr-10', className))}
        {...props}
      />
      {rightSlot && <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{rightSlot}</div>}
    </div>
  )
}
