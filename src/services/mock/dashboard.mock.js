import { BLOG_STATUS } from '@/utils/constants'
import { delay, mockDb } from './mockDb'

export const dashboardMock = {
  async getSummary() {
    await delay()
    const blogs = mockDb.read('blogs')
    const published = blogs.filter((blog) => blog.status === BLOG_STATUS.PUBLISHED).length
    return {
      stats: {
        total_blogs: blogs.length,
        published_blogs: published,
        draft_blogs: blogs.length - published,
        total_seo_pages: mockDb.read('seo').length,
      },
      recent_blogs: blogs.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, 5),
    }
  },
}
