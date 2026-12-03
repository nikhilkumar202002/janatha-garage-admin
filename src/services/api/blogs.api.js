import { api } from './axios'

/**
 * Expected Laravel resource endpoints:
 *   GET    /blogs?page=&per_page=&search=&status=  -> { data: Blog[], meta: { current_page, last_page, per_page, total, from, to } }
 *   GET    /blogs/{id}                              -> { data: Blog }
 *   POST   /blogs            (multipart)            -> { data: Blog }
 *   POST   /blogs/{id}       (multipart, _method=PUT) -> { data: Blog }
 *   PATCH  /blogs/{id}/status { status }            -> { data: Blog }
 *   DELETE /blogs/{id}
 *   POST   /blogs/images     (multipart: image)     -> { url }
 */
const unwrap = (response) => response.data?.data ?? response.data

function toFormData(payload, method) {
  const form = new FormData()
  const fields = ['title', 'slug', 'excerpt', 'content', 'featured_image_alt', 'meta_title', 'meta_description', 'status']
  fields.forEach((field) => form.append(field, payload[field] ?? ''))
  if (payload.featured_image_file) form.append('featured_image', payload.featured_image_file)
  if (payload.remove_featured_image) form.append('remove_featured_image', '1')
  // Laravel/PHP only parses multipart bodies on POST, so spoof PUT.
  if (method) form.append('_method', method)
  return form
}

export const blogsApi = {
  async list(params) {
    const { data } = await api.get('/blogs', { params })
    return { data: data.data, meta: data.meta }
  },
  async get(id) {
    return unwrap(await api.get(`/blogs/${id}`))
  },
  async create(payload) {
    return unwrap(await api.post('/blogs', toFormData(payload)))
  },
  async update(id, payload) {
    return unwrap(await api.post(`/blogs/${id}`, toFormData(payload, 'PUT')))
  },
  async setStatus(id, status) {
    return unwrap(await api.patch(`/blogs/${id}/status`, { status }))
  },
  async remove(id) {
    await api.delete(`/blogs/${id}`)
  },
  async uploadContentImage(file) {
    const form = new FormData()
    form.append('image', file)
    const { data } = await api.post('/blogs/images', form)
    return { url: data.url ?? data.data?.url }
  },
}
