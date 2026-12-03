import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils/cn'

/** Accessible modal shell: focus trap-lite, Escape to close, scroll lock. */
export default function Modal({ open, onClose, title, description, children, footer, className, dismissible = true }) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const focusable = panelRef.current?.querySelector('[data-autofocus], button, [href], input, textarea, select')
    focusable?.focus()

    const onKey = (event) => {
      if (event.key === 'Escape' && dismissible) onClose?.()
      if (event.key === 'Tab' && panelRef.current) {
        const nodes = panelRef.current.querySelectorAll('button:not(:disabled), [href], input, textarea, select')
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [open, onClose, dismissible])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div className="absolute inset-0 bg-zinc-950/50" onClick={dismissible ? onClose : undefined} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn('relative w-full max-w-md rounded-xl bg-white shadow-xl', className)}
      >
        <div className="p-6">
          <h2 id={titleId} className="text-base font-semibold text-zinc-900">
            {title}
          </h2>
          {description && (
            <p id={descId} className="mt-2 text-sm leading-relaxed text-zinc-600">
              {description}
            </p>
          )}
          {children}
        </div>
        {footer && <div className="flex flex-col-reverse gap-2 rounded-b-xl border-t border-zinc-100 bg-zinc-50 px-6 py-4 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
