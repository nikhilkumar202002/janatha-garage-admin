import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import BlogForm from '@/components/blog/BlogForm'
import { PageHeader } from '@/components/ui'
import { PATHS } from '@/routes/paths'
import { blogService } from '@/services/blogService'
import { BLOG_STATUS } from '@/utils/constants'

export default function BlogCreatePage() {
  const navigate = useNavigate()

  return (
    <>
      <PageHeader title="New blog post" description="Write an article for the Janatha Garage blog." />
      <BlogForm
        onSubmit={(payload) => blogService.create(payload)}
        afterSave={(blog, status) => {
          toast.success(status === BLOG_STATUS.PUBLISHED ? 'Post published.' : 'Draft saved.')
          navigate(PATHS.blogEdit(blog.id), { replace: true })
        }}
      />
    </>
  )
}
