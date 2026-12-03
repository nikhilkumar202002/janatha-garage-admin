import { AlertTriangle, RotateCw } from 'lucide-react'
import { cn } from '@/utils/cn'
import Button from './Button'

export default function ErrorState({ title = 'Something went wrong', message, onRetry, className }) {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-red-50">
        <AlertTriangle className="size-5 text-red-600" aria-hidden="true" />
      </div>
      <h3 className="text-[15px] font-semibold text-zinc-900">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-zinc-500">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" leftIcon={RotateCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
