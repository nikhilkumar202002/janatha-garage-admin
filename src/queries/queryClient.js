import { QueryClient } from '@tanstack/react-query'

/** Client errors (4xx) will not succeed on a retry; network failures and 5xx might. */
const shouldRetry = (failureCount, error) => {
  const status = error?.response?.status
  if (status && status < 500) return false
  return failureCount < 1
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is shown from cache for 30 s before a background refetch; mutations
      // invalidate the affected keys, so edits appear immediately regardless.
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
})
