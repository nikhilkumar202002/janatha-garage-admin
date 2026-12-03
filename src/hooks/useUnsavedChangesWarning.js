import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'

/**
 * Warns before leaving a page with unsaved changes: blocks in-app navigation
 * (render <UnsavedChangesDialog blocker={blocker} />) and asks the browser to
 * confirm tab close / reload.
 *
 * Call allowNavigation() right before navigating away after a successful save.
 */
export function useUnsavedChangesWarning(when) {
  const whenRef = useRef(when)
  const bypassRef = useRef(false)

  useEffect(() => {
    whenRef.current = when
    if (when) bypassRef.current = false
  }, [when])

  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        whenRef.current && !bypassRef.current && currentLocation.pathname !== nextLocation.pathname,
      [],
    ),
  )

  useEffect(() => {
    if (!when) return
    const handler = (event) => {
      if (bypassRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [when])

  const allowNavigation = useCallback(() => {
    bypassRef.current = true
  }, [])

  return { blocker, allowNavigation }
}
