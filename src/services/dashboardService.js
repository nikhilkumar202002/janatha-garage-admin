import { api } from './api/axios'
import { normalizeDashboard, unwrap } from './api/normalize'

/**
 * Laravel endpoint:
 *   GET /admin/dashboard
 *     -> { success, data: { total_blogs, published_blogs, draft_blogs, total_seo_pages, recent_blogs: Blog[] } }
 *        recent_blogs: the five newest posts (id, title, slug, featured_image, status, created_at, updated_at)
 */
export const dashboardService = {
  async getSummary({ signal } = {}) {
    return normalizeDashboard(unwrap(await api.get('/admin/dashboard', { signal })))
  },
}
