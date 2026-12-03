import { api } from './axios'

/**
 * Expected Laravel endpoint:
 *   GET /dashboard -> { stats: { total_blogs, published_blogs, draft_blogs, total_seo_pages }, recent_blogs: Blog[] }
 */
export const dashboardApi = {
  async getSummary() {
    const { data } = await api.get('/dashboard')
    return data.data ?? data
  },
}
