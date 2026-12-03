import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { blogService } from '@/services/blogService'
import { dashboardService } from '@/services/dashboardService'
import { seoService } from '@/services/seoService'
import { parseApiError } from '@/utils/errors'
import { queryKeys } from './queryKeys'

/**
 * useQuery with the shape pages already use:
 *   { data, error: { message, status, fieldErrors } | null, isLoading, isFetching, reload }
 * `isLoading` is true only while there is no data yet (first load).
 */
function useApiQuery(options) {
  const query = useQuery(options)
  const { error: rawError, refetch } = query
  const error = useMemo(() => (rawError ? parseApiError(rawError) : null), [rawError])
  return {
    data: query.data,
    error,
    isLoading: query.isPending,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    reload: refetch,
  }
}

/* ---------- Queries ---------- */

export const useDashboard = () =>
  useApiQuery({
    queryKey: queryKeys.dashboard,
    queryFn: ({ signal }) => dashboardService.getSummary({ signal }),
  })

export const useBlogList = (params) =>
  useApiQuery({
    queryKey: queryKeys.blogs.list(params),
    queryFn: ({ signal }) => blogService.list(params, { signal }),
    // Keep the current page on screen while the next page / filter loads.
    placeholderData: keepPreviousData,
  })

export const useBlog = (id) =>
  useApiQuery({
    queryKey: queryKeys.blogs.detail(id),
    queryFn: ({ signal }) => blogService.get(id, { signal }),
    enabled: Boolean(id),
  })

export const useSeoPages = () =>
  useApiQuery({
    queryKey: queryKeys.seo.list,
    queryFn: ({ signal }) => seoService.list({ signal }),
  })

export const useSeoPage = (id) =>
  useApiQuery({
    queryKey: queryKeys.seo.detail(id),
    queryFn: ({ signal }) => seoService.get(id, { signal }),
    enabled: Boolean(id),
  })

/* ---------- Mutations ---------- */

/** After any blog write: cache the saved post, refresh every list and the dashboard counts. */
function useBlogWriteSync() {
  const queryClient = useQueryClient()
  return (saved) => {
    if (saved?.id != null) queryClient.setQueryData(queryKeys.blogs.detail(saved.id), saved)
    queryClient.invalidateQueries({ queryKey: queryKeys.blogs.lists })
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  }
}

export function useCreateBlog() {
  const sync = useBlogWriteSync()
  return useMutation({ mutationFn: (payload) => blogService.create(payload), onSuccess: sync })
}

export function useUpdateBlog(id) {
  const sync = useBlogWriteSync()
  return useMutation({ mutationFn: (payload) => blogService.update(id, payload), onSuccess: sync })
}

export function useSetBlogStatus() {
  const sync = useBlogWriteSync()
  return useMutation({ mutationFn: ({ id, status }) => blogService.setStatus(id, status), onSuccess: sync })
}

export function useDeleteBlog() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => blogService.remove(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.blogs.detail(id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.blogs.lists })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })
}

export function useUpdateSeoPage(id) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values) => seoService.update(id, values),
    onSuccess: (saved) => {
      // The response is the full, authoritative record: patch the caches
      // directly instead of refetching.
      queryClient.setQueryData(queryKeys.seo.detail(id), (prev) => ({ ...prev, ...saved }))
      queryClient.setQueryData(queryKeys.seo.list, (pages) =>
        Array.isArray(pages) ? pages.map((page) => (String(page.id) === String(id) ? { ...page, ...saved } : page)) : pages,
      )
    },
  })
}
