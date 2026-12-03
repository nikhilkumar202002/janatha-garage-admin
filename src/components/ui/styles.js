import { cn } from '@/utils/cn'

const VARIANTS = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 focus-visible:ring-brand-500/40 disabled:bg-brand-300',
  secondary: 'border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 focus-visible:ring-zinc-400/30',
  ghost: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-zinc-400/30',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600/40 disabled:bg-red-300',
  dark: 'bg-zinc-900 text-white hover:bg-zinc-800 focus-visible:ring-zinc-900/30',
}

const SIZES = {
  sm: 'h-8 gap-1.5 px-3 text-[13px]',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-5 text-sm',
  icon: 'size-9',
  'icon-sm': 'size-8',
}

export function buttonClasses({ variant = 'primary', size = 'md', className } = {}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors',
    'focus-visible:ring-4 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70',
    VARIANTS[variant],
    SIZES[size],
    className,
  )
}

export const controlClasses = (hasError, className) =>
  cn(
    'block w-full rounded-lg border bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors',
    'focus:ring-4 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 read-only:bg-zinc-50 read-only:text-zinc-600',
    hasError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
      : 'border-zinc-200 focus:border-brand-400 focus:ring-brand-500/15',
    className,
  )
