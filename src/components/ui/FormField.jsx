import { cn } from '@/utils/cn'

/** Label + control + hint/error wrapper shared by all form inputs. */
export default function FormField({ id, label, required, hint, error, aside, className, children }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {(label || aside) && (
        <div className="flex items-center justify-between gap-3">
          {label && (
            <label htmlFor={id} className="text-[13px] font-medium text-zinc-800">
              {label}
              {required && <span className="ml-0.5 text-brand-500">*</span>}
            </label>
          )}
          {aside}
        </div>
      )}
      {children}
      {error ? (
        <p id={id ? `${id}-error` : undefined} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={id ? `${id}-hint` : undefined} className="text-xs text-zinc-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
