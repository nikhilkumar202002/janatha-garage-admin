import { FilePen, FileText, Globe, PenSquare, Plus, SearchCheck, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import BlogThumbnail from '@/components/blog/BlogThumbnail'
import { Button, Card, CardHeader, DataTable, EmptyState, ErrorState, PageHeader, Skeleton, StatusBadge } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from '@/routes/paths'
import { dashboardService } from '@/services/dashboardService'
import { formatDate } from '@/utils/format'

const STAT_CARDS = [
  { key: 'total_blogs', label: 'Total Blogs', icon: FileText, to: PATHS.blogs, tone: 'bg-zinc-100 text-zinc-700' },
  { key: 'published_blogs', label: 'Published Blogs', icon: Send, to: `${PATHS.blogs}?status=published`, tone: 'bg-emerald-50 text-emerald-600' },
  { key: 'draft_blogs', label: 'Draft Blogs', icon: FilePen, to: `${PATHS.blogs}?status=draft`, tone: 'bg-amber-50 text-amber-600' },
  { key: 'total_seo_pages', label: 'Total SEO Pages', icon: Globe, to: PATHS.seo, tone: 'bg-brand-50 text-brand-600' },
]

function StatCard({ card, value, isLoading }) {
  const Icon = card.icon
  return (
    <Link to={card.to} className="group block rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300">
      <div className="flex items-start justify-between">
        <p className="text-[13px] font-medium text-zinc-500">{card.label}</p>
        <span className={`flex size-9 items-center justify-center rounded-lg ${card.tone}`}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      {isLoading ? <Skeleton className="mt-3 h-8 w-16" /> : <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 tabular-nums">{value ?? 0}</p>}
    </Link>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, error, isLoading, reload } = useAsync(() => dashboardService.getSummary(), [])

  const columns = [
    {
      key: 'title',
      header: 'Post',
      className: 'w-full max-w-0 min-w-48',
      render: (blog) => (
        <Link to={PATHS.blogEdit(blog.id)} className="flex min-w-0 items-center gap-3">
          <BlogThumbnail src={blog.featured_image} alt={blog.featured_image_alt} className="hidden h-10 w-14 sm:block" />
          <span className="line-clamp-2 font-medium text-zinc-900 hover:text-brand-600">{blog.title}</span>
        </Link>
      ),
    },
    { key: 'status', header: 'Status', render: (blog) => <StatusBadge status={blog.status} /> },
    { key: 'updated_at', header: 'Updated', hideBelow: 'sm', className: 'whitespace-nowrap text-zinc-500', render: (blog) => formatDate(blog.updated_at) },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'text-right',
      render: (blog) => (
        <Button to={PATHS.blogEdit(blog.id)} variant="ghost" size="sm">
          Edit
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] ?? 'Admin'}`}
        description="Here's an overview of your website content."
        actions={
          <>
            <Button to={PATHS.seo} variant="secondary" leftIcon={SearchCheck}>
              Manage SEO
            </Button>
            <Button to={PATHS.blogCreate} leftIcon={Plus}>
              New blog post
            </Button>
          </>
        }
      />

      {error && !data ? (
        <Card>
          <ErrorState message={error.message} onRetry={reload} />
        </Card>
      ) : (
        <>
          <section aria-label="Statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STAT_CARDS.map((card) => (
              <StatCard key={card.key} card={card} value={data?.stats?.[card.key]} isLoading={isLoading && !data} />
            ))}
          </section>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Card className="overflow-hidden xl:col-span-2">
              <CardHeader
                title="Recent blog posts"
                description="Latest updated posts"
                action={
                  <Button to={PATHS.blogs} variant="ghost" size="sm">
                    View all
                  </Button>
                }
              />
              <DataTable
                caption="Recent blog posts"
                columns={columns}
                rows={data?.recent_blogs}
                isLoading={isLoading}
                skeletonRows={5}
                empty={
                  <EmptyState
                    icon={FileText}
                    title="No blog posts yet"
                    description="Write your first article to share car-care tips with customers."
                    action={
                      <Button to={PATHS.blogCreate} leftIcon={Plus}>
                        Create a blog post
                      </Button>
                    }
                  />
                }
              />
            </Card>

            <Card>
              <CardHeader title="Quick actions" />
              <div className="space-y-2 p-3">
                {[
                  { to: PATHS.blogCreate, icon: PenSquare, title: 'Write a new post', text: 'Draft or publish a blog article.' },
                  { to: `${PATHS.blogs}?status=draft`, icon: FilePen, title: 'Review drafts', text: 'Finish and publish draft posts.' },
                  { to: PATHS.seo, icon: SearchCheck, title: 'Update page SEO', text: 'Edit meta titles and descriptions.' },
                ].map(({ to, icon: Icon, title, text }) => (
                  <Link key={title} to={to} className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-zinc-50">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white">
                      <Icon className="size-4 text-zinc-600" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13.5px] font-medium text-zinc-900">{title}</span>
                      <span className="block text-xs text-zinc-500">{text}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  )
}
