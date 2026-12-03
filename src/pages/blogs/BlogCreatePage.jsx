import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import BlogForm from '@/components/blog/BlogForm'
import { PageHeader } from '@/components/ui'
import { useCreateBlog } from '@/queries/hooks'
import { PATHS } from '@/routes/paths'
import { BLOG_STATUS } from '@/utils/constants'

export default function BlogCreatePage() {
  const navigate = useNavigate()
  const { mutateAsync: createBlog } = useCreateBlog()

  return (
    <>
      <PageHeader title="New blog post" description="Write an article for the Janatha Garage blog." />
      <BlogForm
        onSubmit={createBlog}
        afterSave={(blog, status) => {
          toast.success(status === BLOG_STATUS.PUBLISHED ? 'Post published.' : 'Draft saved.')
          navigate(PATHS.blogEdit(blog.id), { replace: true })
        }}
      />
    </>
  )
}
