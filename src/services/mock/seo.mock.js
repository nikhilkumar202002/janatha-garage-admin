import { delay, mockDb, mockError, nowIso } from './mockDb'

export const seoMock = {
  async list() {
    await delay()
    return mockDb.read('seo')
  },

  async get(id) {
    await delay(250)
    const page = mockDb.read('seo').find((row) => String(row.id) === String(id))
    if (!page) throw mockError(404, 'SEO page not found.')
    return page
  },

  /** Only meta_title and meta_description may change; names and routes are fixed. */
  async update(id, { meta_title, meta_description }) {
    await delay(500)
    const rows = mockDb.read('seo')
    const page = rows.find((row) => String(row.id) === String(id))
    if (!page) throw mockError(404, 'SEO page not found.')
    const updated = { ...page, meta_title, meta_description, updated_at: nowIso() }
    mockDb.write('seo', rows.map((row) => (row.id === page.id ? updated : row)))
    return updated
  },
}
