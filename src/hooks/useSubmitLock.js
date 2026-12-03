import { useCallback, useRef } from 'react'

/**
 * Prevents duplicate submissions: `lock(handler)` runs the async handler only
 * if no other locked handler is still running. A ref is used because state
 * updates land too late to stop a fast double click or Enter + click.
 */
export function useSubmitLock() {
  const locked = useRef(false)
  return useCallback(async (handler) => {
    if (locked.current) return
    locked.current = true
    try {
      await handler()
    } finally {
      locked.current = false
    }
  }, [])
}
