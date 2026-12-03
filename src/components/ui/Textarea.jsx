import { cn } from '@/utils/cn'
import { controlClasses } from './styles'

export default function Textarea({ ref, className, error, id, rows = 4, ...props }) {
  return (
    <textarea
      ref={ref}
      id={id}
      rows={rows}
      aria-invalid={error ? true : undefined}
      aria-describedby={error && id ? `${id}-error` : undefined}
      className={controlClasses(error, cn('resize-y py-2.5 leading-relaxed', className))}
      {...props}
    />
  )
}
