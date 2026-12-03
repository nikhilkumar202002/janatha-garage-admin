import { api } from './axios'

/**
 * Expected Laravel endpoints:
 *   GET /seo-pages        -> { data: SeoPage[] }
 *   GET /seo-pages/{id}   -> { data: SeoPage }
 *   PUT /seo-pages/{id}   { meta_title, meta_description } -> { data: SeoPage }
 * The backend must reject changes to page_name and page_url.
 */
const unwrap = (response) => response.data?.data ?? response.data

export const seoApi = {
  async list() {
    return unwrap(await api.get('/seo-pages'))
  },
  async get(id) {
    return unwrap(await api.get(`/seo-pages/${id}`))
  },
  async update(id, { meta_title, meta_description }) {
    return unwrap(await api.put(`/seo-pages/${id}`, { meta_title, meta_description }))
  },
}
