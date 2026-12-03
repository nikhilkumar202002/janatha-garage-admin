import { useEffect } from 'react'

export function useClickOutside(ref, handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const listener = (event) => {
      if (ref.current && !ref.current.contains(event.target)) handler(event)
    }
    const onKey = (event) => event.key === 'Escape' && handler(event)
    document.addEventListener('mousedown', listener)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', listener)
      document.removeEventListener('keydown', onKey)
    }
  }, [ref, handler, enabled])
}
