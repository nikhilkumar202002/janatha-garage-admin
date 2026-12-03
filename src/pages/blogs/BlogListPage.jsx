import { Eye, FileText, Pencil, Plus, Search, Send, Trash2, Undo2, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import BlogThumbnail from '@/components/blog/BlogThumbnail'
import { Button, Card, ConfirmDialog, DataTable, EmptyState, Input, PageHeader, Pagination, Select, StatusBadge } from '@/components/ui'
import { useDebounce } from '@/hooks/useDebounce'
import { useBlogList, useDeleteBlog, useSetBlogStatus } from '@/queries/hooks'
import { PATHS } from '@/routes/paths'
import { BLOG_STATUS, BLOG_STATUS_OPTIONS, PAGE_SIZE } from '@/utils/constants'
import { notifyError } from '@/utils/errors'
import { formatDate } from '@/utils/format'

const SEARCH_MAX_LENGTH = 100

function RowActions({ blog, busy, onToggleStatus, onDelete }) {
  const isPublished = blog.status === BLOG_STATUS.PUBLISHED
  return (
    <div className="flex items-center justify-end gap-0.5">
      <Button to={PATHS.blogPreview(blog.id)} variant="ghost" size="icon-sm" aria-label={`Preview “${blog.title}”`} title="Preview">
        <Eye className="size-4" />
      </Button>
      <Button to={PATHS.blogEdit(blog.id)} variant="ghost" size="icon-sm" aria-label={`Edit “${blog.title}”`} title="Edit">
        <Pencil className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        isLoading={busy}
        onClick={() => onToggleStatus(blog)}
        aria-label={`${isPublished ? 'Unpublish' : 'Publish'} “${blog.title}”`}
        title={isPublished ? 'Unpublish' : 'Publish'}
        className={isPublished ? '' : 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700'}
      >
        {!busy && (isPublished ? <Undo2 className="size-4" /> : <Send className="size-4" />)}
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onDelete(blog)}
        aria-label={`Delete “${blog.title}”`}
        title="Delete"
        className="text-red-600 hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  )
}

export default function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  // URL params are user-editable: keep them within what the API accepts.
  const page = Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1)
  const rawStatus = searchParams.get('status') ?? ''
  const status = Object.values(BLOG_STATUS).includes(rawStatus) ? rawStatus : ''
  const query = (searchParams.get('q') ?? '').slice(0, SEARCH_MAX_LENGTH)
  const [search, setSearch] = useState(query)
  const debouncedSearch = useDebounce(search.trim())
  const [toDelete, setToDelete] = useState(null)
  const statusMutation = useSetBlogStatus()
  const deleteMutation = useDeleteBlog()
  const busyId = statusMutation.isPending ? statusMutation.variables?.id : null
  const deleting = deleteMutation.isPending

  const updateParams = useCallback(
    (changes) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  // Push the search term into the URL (and reset to page 1) once typing settles.
  useEffect(() => {
    if (debouncedSearch !== query) updateParams({ q: debouncedSearch, page: '' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const { data, error, isLoading, isFetching, reload } = useBlogList({ page, per_page: PAGE_SIZE, search: query, status })

  // A page number past the end (e.g. after deletions elsewhere) snaps back to the last page.
  const lastPage = data?.meta?.last_page
  useEffect(() => {
    if (lastPage && page > lastPage) updateParams({ page: lastPage > 1 ? String(lastPage) : '' })
  }, [lastPage, page, updateParams])

  const toggleStatus = async (blog) => {
    if (statusMutation.isPending) return
    const next = blog.status === BLOG_STATUS.PUBLISHED ? BLOG_STATUS.DRAFT : BLOG_STATUS.PUBLISHED
    try {
      await statusMutation.mutateAsync({ id: blog.id, status: next })
      toast.success(next === BLOG_STATUS.PUBLISHED ? 'Post published.' : 'Post moved to drafts.')
    } catch (err) {
      // The API decides whether a post is complete enough to publish (422).
      const details = Object.values(err?.response?.status === 422 ? (err.response.data?.errors ?? {}) : {}).flat()
      if (details.length) toast.error('This post cannot be published yet.', { id: `publish-blocked:${blog.id}`, description: details.join(' ') })
      else notifyError(err, 'The status could not be changed.')
    }
  }

  const confirmDelete = async () => {
    if (deleting || !toDelete) return
    try {
      await deleteMutation.mutateAsync(toDelete.id)
      toast.success('Post deleted.')
      setToDelete(null)
      // Step back a page if the last row on this page was removed.
      if (data?.data.length === 1 && page > 1) updateParams({ page: page - 1 > 1 ? String(page - 1) : '' })
    } catch (err) {
      notifyError(err, 'The post could not be deleted.')
      // Already gone (deleted in another tab): close the dialog; the list refreshes.
      if (err?.response?.status === 404) {
        setToDelete(null)
        reload()
      }
    }
  }

  const hasFilters = Boolean(query || status)

  const columns = [
    {
      key: 'title',
      header: 'Post',
      // w-full + max-w-0 lets this cell shrink so long titles truncate instead of widening the table.
      className: 'w-full max-w-0 min-w-40',
      render: (blog) => (
        <div className="flex min-w-0 items-center gap-3">
          <BlogThumbnail src={blog.featured_image} alt={blog.featured_image_alt} className="hidden h-11 w-16 sm:block" />
          <div className="min-w-0">
            <Link to={PATHS.blogEdit(blog.id)} className="line-clamp-2 font-medium text-zinc-900 hover:text-brand-600">
              {blog.title}
            </Link>
            <p className="mt-0.5 truncate font-mono text-xs text-zinc-400">/{blog.slug}</p>
            <StatusBadge status={blog.status} className="mt-1.5 sm:hidden" />
          </div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', hideBelow: 'sm', render: (blog) => <StatusBadge status={blog.status} /> },
    {
      key: 'published_at',
      header: 'Published',
      hideBelow: 'lg',
      className: 'whitespace-nowrap text-zinc-500',
      render: (blog) => (blog.published_at ? formatDate(blog.published_at) : <span className="text-zinc-400">—</span>),
    },
    { key: 'updated_at', header: 'Updated', hideBelow: 'sm', className: 'whitespace-nowrap text-zinc-500', render: (blog) => formatDate(blog.updated_at) },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-px',
      render: (blog) => <RowActions blog={blog} busy={busyId === blog.id} onToggleStatus={toggleStatus} onDelete={setToDelete} />,
    },
  ]

  return (
    <>
      <PageHeader
        title="Blog Management"
        description="Create, edit and publish articles for the Janatha Garage website."
        actions={
          <Button to={PATHS.blogCreate} leftIcon={Plus}>
            Add new blog
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-zinc-100 p-4 sm:flex-row sm:items-center">
          <div className="flex-1 sm:max-w-sm">
            <Input
              type="search"
              aria-label="Search blog posts"
              placeholder="Search by title or description…"
              leftIcon={Search}
              maxLength={SEARCH_MAX_LENGTH}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Select
            aria-label="Filter by status"
            className="sm:w-44"
            options={BLOG_STATUS_OPTIONS}
            value={status}
            onChange={(event) => updateParams({ status: event.target.value, page: '' })}
          />
          {hasFilters && (
            <Button
              variant="ghost"
              leftIcon={X}
              onClick={() => {
                setSearch('')
                updateParams({ q: '', status: '', page: '' })
              }}
            >
              Clear
            </Button>
          )}
        </div>

        <DataTable
          caption="Blog posts"
          columns={columns}
          rows={data?.data}
          isLoading={isLoading || (isFetching && !error)}
          error={error}
          onRetry={reload}
          skeletonRows={PAGE_SIZE}
          empty={
            hasFilters ? (
              <EmptyState icon={Search} title="No matching posts" description="Try a different search term or status filter." />
            ) : (
              <EmptyState
                icon={FileText}
                title="No blog posts yet"
                description="Share car-care tips and workshop news with your customers."
                action={
                  <Button to={PATHS.blogCreate} leftIcon={Plus}>
                    Write your first post
                  </Button>
                }
              />
            )
          }
        />
        {!error && <Pagination meta={data?.meta} onPageChange={(next) => updateParams({ page: next > 1 ? String(next) : '' })} />}
      </Card>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this blog post?"
        description={toDelete ? `“${toDelete.title}” will be permanently deleted. This cannot be undone.` : ''}
        confirmLabel="Delete post"
        isLoading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
