import { Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { buttonClasses } from './styles'

export default function Button({
  as,
  to,
  href,
  variant,
  size,
  className,
  isLoading = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  children,
  disabled,
  type = 'button',
  ...props
}) {
  const classes = buttonClasses({ variant, size, className })
  const iconSize = size === 'sm' || size === 'icon-sm' ? 'size-3.5' : 'size-4'
  const content = (
    <>
      {isLoading ? (
        <Loader2 className={cn(iconSize, 'animate-spin')} aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className={iconSize} aria-hidden="true" />
      )}
      {children}
      {RightIcon && !isLoading && <RightIcon className={iconSize} aria-hidden="true" />}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }
  if (href || as === 'a') {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  }
  return (
    <button type={type} className={classes} disabled={disabled || isLoading} aria-busy={isLoading || undefined} {...props}>
      {content}
    </button>
  )
}
