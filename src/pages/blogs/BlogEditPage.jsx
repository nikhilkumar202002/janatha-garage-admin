import { ArrowLeft, Eye } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import BlogForm from '@/components/blog/BlogForm'
import { Button, Card, ErrorState, FormSkeleton, PageHeader } from '@/components/ui'
import { useBlog, useUpdateBlog } from '@/queries/hooks'
import { PATHS } from '@/routes/paths'
import { BLOG_STATUS } from '@/utils/constants'

export default function BlogEditPage() {
  const { id } = useParams()
  const { data: blog, error, isLoading, reload } = useBlog(id)
  const { mutateAsync: updateBlog } = useUpdateBlog(id)

  if (error) {
    return (
      <Card>
        <ErrorState
          title={error.status === 404 ? 'Blog post not found' : 'Could not load this post'}
          message={error.message}
          onRetry={error.status === 404 ? undefined : reload}
        />
        <div className="flex justify-center pb-10">
          <Button to={PATHS.blogs} variant="secondary" leftIcon={ArrowLeft}>
            Back to blogs
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <>
      <PageHeader
        title="Edit blog post"
        description={blog?.title ?? 'Loading…'}
        actions={
          blog && (
            <Button to={PATHS.blogPreview(blog.id)} variant="secondary" leftIcon={Eye}>
              Preview
            </Button>
          )
        }
      />
      {isLoading && !blog ? (
        <Card className="p-5">
          <FormSkeleton />
        </Card>
      ) : (
        <BlogForm
          key={blog.id}
          blog={blog}
          onSubmit={updateBlog}
          afterSave={(saved, status) => {
            toast.success(status === BLOG_STATUS.PUBLISHED ? 'Post published and saved.' : 'Draft saved.')
          }}
        />
      )}
    </>
  )
}
