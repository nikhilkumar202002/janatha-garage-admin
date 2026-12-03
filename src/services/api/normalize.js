import { PAGE_SIZE } from '@/utils/constants'

/** Laravel API Resources wrap payloads in `data`; plain JSON responses do not. */
export const unwrap = (response) => {
  const body = response?.data
  return body && typeof body === 'object' && 'data' in body ? body.data : body
}

const toNumber = (value, fallback = 0) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

/**
 * Blog record as the UI expects it. `featured_image` is always a URL or null.
 * The API names two blog fields differently from the admin forms:
 *   short_description -> excerpt, image_alt -> featured_image_alt
 */
export const BLOG_FIELD_MAP = { short_description: 'excerpt', image_alt: 'featured_image_alt' }

export function normalizeBlog(raw) {
  if (!raw || typeof raw !== 'object') return raw
  return {
    ...raw,
    excerpt: raw.short_description ?? raw.excerpt ?? '',
    featured_image_alt: raw.image_alt ?? raw.featured_image_alt ?? '',
    featured_image: raw.featured_image_url ?? raw.featured_image ?? null,
  }
}

/** Rename Laravel 422 error keys so they match the form field names. */
export function renameValidationFields(error, fieldMap) {
  const errors = error?.response?.data?.errors
  if (errors && typeof errors === 'object') {
    error.response.data.errors = Object.fromEntries(
      Object.entries(errors).map(([field, messages]) => [fieldMap[field] ?? field, messages]),
    )
  }
  return error
}

/**
 * Accepts a Laravel paginated resource collection ({ data, meta }) or a plain
 * paginator ({ data, current_page, ... }) and returns { data, meta }.
 */
export function normalizePaginated(body, mapItem = (item) => item) {
  const rows = Array.isArray(body?.data) ? body.data : []
  const meta = body?.meta ?? body ?? {}
  const total = toNumber(meta.total, rows.length)
  const perPage = toNumber(meta.per_page, PAGE_SIZE)
  const currentPage = toNumber(meta.current_page, 1)
  const from = meta.from ?? (total ? (currentPage - 1) * perPage + 1 : 0)
  return {
    data: rows.map(mapItem),
    meta: {
      current_page: currentPage,
      last_page: Math.max(1, toNumber(meta.last_page, 1)),
      per_page: perPage,
      total,
      from: toNumber(from, 0),
      to: toNumber(meta.to ?? (total ? from + rows.length - 1 : 0), 0),
    },
  }
}

/** SEO page record. `page_type` drives the "Main / Service pages" filter. */
export function normalizeSeoPage(raw) {
  if (!raw || typeof raw !== 'object') return raw
  const pageUrl = raw.page_url ?? ''
  return {
    ...raw,
    page_url: pageUrl,
    page_type: raw.page_type ?? (pageUrl.startsWith('/car-services/') ? 'service' : 'page'),
  }
}

/** Accepts flat statistics ({ total_blogs, ..., recent_blogs }) or a nested `stats` object. */
export function normalizeDashboard(body) {
  const stats = body?.stats ?? body ?? {}
  return {
    stats: {
      total_blogs: toNumber(stats.total_blogs),
      published_blogs: toNumber(stats.published_blogs),
      draft_blogs: toNumber(stats.draft_blogs),
      total_seo_pages: toNumber(stats.total_seo_pages),
    },
    recent_blogs: Array.isArray(body?.recent_blogs) ? body.recent_blogs.map(normalizeBlog) : [],
  }
}
