import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { parseApiError } from '@/utils/errors'

/**
 * Run an async loader whenever its dependencies change.
 * Returns { data, error, isLoading, reload, setData }.
 */
export function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true })
  const requestId = useRef(0)
  const loaderRef = useRef(loader)
  useLayoutEffect(() => {
    loaderRef.current = loader
  })

  const run = useCallback(async () => {
    const id = ++requestId.current
    setState((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const data = await loaderRef.current()
      if (id === requestId.current) setState({ data, error: null, isLoading: false })
    } catch (error) {
      if (id === requestId.current) setState((prev) => ({ ...prev, error: parseApiError(error), isLoading: false }))
    }
  }, [])

  useEffect(() => {
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const setData = useCallback((updater) => {
    setState((prev) => ({ ...prev, data: typeof updater === 'function' ? updater(prev.data) : updater }))
  }, [])

  return { ...state, reload: run, setData }
}
