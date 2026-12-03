import { api } from './api/axios'
import { normalizeSeoPage, unwrap } from './api/normalize'

/**
 * Laravel endpoints:
 *   GET /admin/seo         -> { data: SeoPage[] }   (all pages, unpaginated)
 *   GET /admin/seo/{id}    -> { data: SeoPage }
 *   PUT /admin/seo/{id}    { meta_title, meta_description } -> { data: SeoPage }
 * Only the two meta fields are ever sent; the backend must reject changes
 * to page_name and page_url.
 */
const seoUrl = (id) => `/admin/seo/${encodeURIComponent(id)}`

export const seoService = {
  async list({ signal } = {}) {
    const rows = unwrap(await api.get('/admin/seo', { signal }))
    return Array.isArray(rows) ? rows.map(normalizeSeoPage) : []
  },

  async get(id, { signal } = {}) {
    return normalizeSeoPage(unwrap(await api.get(seoUrl(id), { signal })))
  },

  async update(id, { meta_title, meta_description }) {
    return normalizeSeoPage(unwrap(await api.put(seoUrl(id), { meta_title, meta_description })))
  },
}
