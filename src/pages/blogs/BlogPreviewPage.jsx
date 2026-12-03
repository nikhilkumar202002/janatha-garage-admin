import { ArrowLeft, CalendarDays, Clock, Pencil } from 'lucide-react'
import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { Button, Card, ErrorState, Skeleton, StatusBadge } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { PATHS } from '@/routes/paths'
import { blogService } from '@/services/blogService'
import { BLOG_STATUS } from '@/utils/constants'
import { formatDate, readingTime } from '@/utils/format'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

export default function BlogPreviewPage() {
  const { id } = useParams()
  const { data: blog, error, isLoading, reload } = useAsync(() => blogService.get(id), [id])
  const html = useMemo(() => sanitizeHtml(blog?.content), [blog?.content])

  if (error) {
    return (
      <Card>
        <ErrorState title={error.status === 404 ? 'Blog post not found' : 'Could not load this post'} message={error.message} onRetry={error.status === 404 ? undefined : reload} />
      </Card>
    )
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3 text-[13px] text-zinc-600">
          <span className="font-medium text-zinc-900">Preview</span>
          {blog && <StatusBadge status={blog.status} />}
          {blog?.status === BLOG_STATUS.DRAFT && <span className="hidden sm:inline">This post is not visible on the website yet.</span>}
        </div>
        <div className="flex gap-2">
          <Button to={PATHS.blogs} variant="ghost" size="sm" leftIcon={ArrowLeft}>
            All posts
          </Button>
          {blog && (
            <Button to={PATHS.blogEdit(blog.id)} size="sm" leftIcon={Pencil}>
              Edit post
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        {isLoading && !blog ? (
          <div className="mx-auto max-w-3xl space-y-4 p-6 sm:p-10">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="aspect-[16/9] w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : (
          <article className="mx-auto max-w-3xl px-5 py-8 sm:px-10 sm:py-12">
            <p className="text-xs font-semibold tracking-[0.16em] text-brand-600 uppercase">Janatha Garage Blog</p>
            <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight text-zinc-900 sm:text-4xl">{blog.title}</h1>
            {blog.excerpt && <p className="mt-4 text-lg leading-relaxed text-zinc-600">{blog.excerpt}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden="true" />
                {formatDate(blog.published_at || blog.updated_at)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden="true" />
                {readingTime(blog.content)} min read
              </span>
            </div>
            {blog.featured_image && (
              <img src={blog.featured_image} alt={blog.featured_image_alt || ''} className="mt-8 aspect-[16/9] w-full rounded-xl bg-zinc-100 object-cover" />
            )}
            {html ? (
              <div className="prose-content mt-8" dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <p className="mt-8 rounded-lg border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-500">This post has no content yet.</p>
            )}
          </article>
        )}
      </Card>
    </>
  )
}
