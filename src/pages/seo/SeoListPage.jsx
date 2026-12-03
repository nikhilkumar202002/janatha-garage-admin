import { ExternalLink, Globe, Pencil, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, DataTable, EmptyState, Input, PageHeader } from '@/components/ui'
import { env } from '@/config/env'
import { useSeoPages } from '@/queries/hooks'
import { PATHS } from '@/routes/paths'
import { SEO_LIMITS } from '@/utils/constants'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'
import { getLengthStatus } from '@/utils/seo'

const FILTERS = [
  { value: 'all', label: 'All pages' },
  { value: 'page', label: 'Main pages' },
  { value: 'service', label: 'Service pages' },
]

function MetaHealth({ page }) {
  const title = getLengthStatus(page.meta_title?.length ?? 0, SEO_LIMITS.title)
  const description = getLengthStatus(page.meta_description?.length ?? 0, SEO_LIMITS.description)
  const ok = title === 'good' && description === 'good'
  const missing = title === 'empty' || description === 'empty'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap',
        ok ? 'text-emerald-600' : missing ? 'text-red-600' : 'text-amber-600',
      )}
    >
      <span className={cn('size-1.5 rounded-full', ok ? 'bg-emerald-500' : missing ? 'bg-red-500' : 'bg-amber-500')} aria-hidden="true" />
      {ok ? 'Good' : missing ? 'Missing' : 'Needs review'}
    </span>
  )
}

export default function SeoListPage() {
  const { data: pages, error, isLoading, reload } = useSeoPages()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (pages ?? [])
      .filter((page) => filter === 'all' || page.page_type === filter)
      .filter((page) => !term || [page.page_name, page.page_url, page.meta_title].some((value) => value?.toLowerCase().includes(term)))
  }, [pages, search, filter])

  const columns = [
    {
      key: 'page_name',
      header: 'Page',
      className: 'min-w-44',
      render: (page) => (
        <div className="min-w-0">
          <Link to={PATHS.seoEdit(page.id)} className="font-medium text-zinc-900 hover:text-brand-600">
            {page.page_name}
          </Link>
          <a
            href={`${env.publicSiteUrl}${page.page_url}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-block font-mono text-xs break-all text-zinc-400 hover:text-zinc-700"
          >
            {page.page_url}
            <ExternalLink className="ml-1 inline size-3 align-[-1px]" aria-hidden="true" />
            <span className="sr-only">(opens live page in a new tab)</span>
          </a>
        </div>
      ),
    },
    {
      key: 'meta_title',
      header: 'Meta title & description',
      hideBelow: 'md',
      render: (page) => (
        <div className="max-w-md">
          {page.meta_title ? (
            <span className="line-clamp-2 text-zinc-700">{page.meta_title}</span>
          ) : (
            <span className="text-zinc-400 italic">No meta title</span>
          )}
          {page.meta_description ? (
            <span className="mt-0.5 line-clamp-2 text-xs text-zinc-500">{page.meta_description}</span>
          ) : (
            <span className="mt-0.5 block text-xs text-zinc-400 italic">No meta description</span>
          )}
        </div>
      ),
    },
    { key: 'health', header: 'Status', hideBelow: 'sm', render: (page) => <MetaHealth page={page} /> },
    { key: 'updated_at', header: 'Last updated', hideBelow: 'lg', className: 'whitespace-nowrap text-zinc-500', render: (page) => formatDate(page.updated_at) },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-px text-right',
      render: (page) => (
        <Button to={PATHS.seoEdit(page.id)} variant="secondary" size="sm" leftIcon={Pencil} aria-label={`Edit SEO for ${page.page_name}`}>
          Edit
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="SEO Management"
        description="Manage the meta title and description of each public page on the website. Page names and URLs are fixed."
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-zinc-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 sm:max-w-sm">
            <Input
              type="search"
              aria-label="Search pages"
              placeholder="Search pages…"
              leftIcon={Search}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div role="tablist" aria-label="Page type" className="inline-flex rounded-lg bg-zinc-100 p-1">
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors',
                  filter === option.value ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-800',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <DataTable
          caption="Website pages"
          columns={columns}
          rows={rows}
          isLoading={isLoading}
          error={error}
          onRetry={reload}
          skeletonRows={8}
          empty={
            pages?.length ? (
              <EmptyState icon={Search} title="No matching pages" description="Try a different search term." />
            ) : (
              <EmptyState icon={Globe} title="No pages found" description="Website pages will appear here once they are registered by the API." />
            )
          }
        />
        {!!rows.length && (
          <p className="border-t border-zinc-100 px-5 py-3 text-[13px] text-zinc-500">
            {rows.length} of {pages?.length ?? 0} pages
          </p>
        )}
      </Card>
    </>
  )
}
