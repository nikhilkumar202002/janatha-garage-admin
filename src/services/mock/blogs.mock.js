import { BLOG_STATUS } from '@/utils/constants'
import { fileToStoredImage } from './imageMock'
import { delay, mockDb, mockError, nowIso } from './mockDb'

const sortByCreated = (a, b) => new Date(b.created_at) - new Date(a.created_at)

function findOrFail(rows, id) {
  const blog = rows.find((row) => String(row.id) === String(id))
  if (!blog) throw mockError(404, 'Blog post not found.')
  return blog
}

function assertUniqueSlug(rows, slug, ignoreId) {
  if (rows.some((row) => row.slug === slug && String(row.id) !== String(ignoreId))) {
    throw mockError(422, 'The given data was invalid.', { slug: ['This slug is already used by another post.'] })
  }
}

async function resolveImage(payload, existing) {
  if (payload.featured_image_file) return fileToStoredImage(payload.featured_image_file)
  if (payload.remove_featured_image) return null
  return existing?.featured_image ?? null
}

function pick(payload) {
  const { title, slug, excerpt, content, featured_image_alt, meta_title, meta_description, status } = payload
  return { title, slug, excerpt, content, featured_image_alt, meta_title, meta_description, status }
}

export const blogsMock = {
  async list({ page = 1, per_page = 10, search = '', status = '' } = {}) {
    await delay()
    const term = search.trim().toLowerCase()
    const filtered = mockDb
      .read('blogs')
      .filter((blog) => !status || blog.status === status)
      .filter((blog) => !term || blog.title.toLowerCase().includes(term) || blog.slug.includes(term))
      .sort(sortByCreated)

    const total = filtered.length
    const lastPage = Math.max(1, Math.ceil(total / per_page))
    const current = Math.min(Math.max(1, page), lastPage)
    const start = (current - 1) * per_page
    return {
      data: filtered.slice(start, start + per_page),
      meta: { current_page: current, last_page: lastPage, per_page, total, from: total ? start + 1 : 0, to: Math.min(start + per_page, total) },
    }
  },

  async get(id) {
    await delay(250)
    return findOrFail(mockDb.read('blogs'), id)
  },

  async create(payload) {
    await delay(600)
    const rows = mockDb.read('blogs')
    assertUniqueSlug(rows, payload.slug)
    const timestamp = nowIso()
    const blog = {
      id: rows.reduce((max, row) => Math.max(max, row.id), 0) + 1,
      ...pick(payload),
      featured_image: await resolveImage(payload),
      published_at: payload.status === BLOG_STATUS.PUBLISHED ? timestamp : null,
      created_at: timestamp,
      updated_at: timestamp,
    }
    mockDb.write('blogs', [blog, ...rows])
    return blog
  },

  async update(id, payload) {
    await delay(600)
    const rows = mockDb.read('blogs')
    const existing = findOrFail(rows, id)
    assertUniqueSlug(rows, payload.slug, id)
    const timestamp = nowIso()
    const updated = {
      ...existing,
      ...pick(payload),
      featured_image: await resolveImage(payload, existing),
      published_at:
        payload.status === BLOG_STATUS.PUBLISHED ? existing.published_at || timestamp : null,
      updated_at: timestamp,
    }
    mockDb.write('blogs', rows.map((row) => (row.id === existing.id ? updated : row)))
    return updated
  },

  async setStatus(id, status) {
    await delay(400)
    const rows = mockDb.read('blogs')
    const existing = findOrFail(rows, id)
    const timestamp = nowIso()
    const updated = {
      ...existing,
      status,
      published_at: status === BLOG_STATUS.PUBLISHED ? existing.published_at || timestamp : null,
      updated_at: timestamp,
    }
    mockDb.write('blogs', rows.map((row) => (row.id === existing.id ? updated : row)))
    return updated
  },

  async remove(id) {
    await delay(400)
    const rows = mockDb.read('blogs')
    findOrFail(rows, id)
    mockDb.write('blogs', rows.filter((row) => String(row.id) !== String(id)))
  },

  async uploadContentImage(file) {
    await delay(300)
    return { url: await fileToStoredImage(file, 1200) }
  },
}
