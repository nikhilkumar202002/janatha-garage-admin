import { api, UPLOAD_TIMEOUT_MS } from './api/axios'
import { BLOG_FIELD_MAP, normalizeBlog, normalizePaginated, renameValidationFields, unwrap } from './api/normalize'
import { uploadService } from './uploadService'

/**
 * Laravel endpoints:
 *   GET    /admin/blogs?page=&per_page=&search=&status=   -> { data: Blog[], meta: { current_page, last_page, per_page, total, from, to } }
 *   POST   /admin/blogs               multipart           -> { data: Blog }
 *   GET    /admin/blogs/{id}                              -> { data: Blog }
 *   PUT    /admin/blogs/{id}          JSON when the featured image is unchanged or removed
 *   POST   /admin/blogs/{id}          multipart with _method=PUT when a new image is uploaded
 *   DELETE /admin/blogs/{id}
 *   PATCH  /admin/blogs/{id}/status   { status }          -> { data: Blog }
 * The API uses short_description and image_alt; the forms use excerpt and
 * featured_image_alt. Mapping happens here and in normalizeBlog.
 */
const TEXT_FIELDS = {
  title: 'title',
  slug: 'slug',
  excerpt: 'short_description',
  content: 'content',
  featured_image_alt: 'image_alt',
  meta_title: 'meta_title',
  meta_description: 'meta_description',
  status: 'status',
}

/** Re-throw API errors with validation keys renamed to the form's field names. */
const withFormFieldErrors = (request) =>
  request.catch((error) => {
    throw renameValidationFields(error, BLOG_FIELD_MAP)
  })

const toApiFields = (payload) =>
  Object.fromEntries(Object.entries(TEXT_FIELDS).map(([field, apiField]) => [apiField, payload[field] ?? '']))

/** Axios sets the multipart Content-Type (with boundary) itself for FormData bodies. */
function toFormData(payload, method) {
  const form = new FormData()
  Object.entries(toApiFields(payload)).forEach(([key, value]) => form.append(key, value))
  if (payload.featured_image_file) form.append('featured_image', payload.featured_image_file)
  if (payload.remove_featured_image) form.append('remove_featured_image', '1')
  // PHP only parses multipart bodies on POST, so updates spoof PUT.
  if (method) form.append('_method', method)
  return form
}

const blogUrl = (id) => `/admin/blogs/${encodeURIComponent(id)}`

export const blogService = {
  async list({ page = 1, per_page, search, status } = {}, { signal } = {}) {
    const params = { page, per_page }
    if (search) params.search = search
    if (status) params.status = status
    const { data: body } = await api.get('/admin/blogs', { params, signal })
    return normalizePaginated(body, normalizeBlog)
  },

  async get(id, { signal } = {}) {
    return normalizeBlog(unwrap(await api.get(blogUrl(id), { signal })))
  },

  async create(payload) {
    return normalizeBlog(unwrap(await withFormFieldErrors(api.post('/admin/blogs', toFormData(payload), { timeout: UPLOAD_TIMEOUT_MS }))))
  },

  async update(id, payload) {
    const request = payload.featured_image_file
      ? api.post(blogUrl(id), toFormData(payload, 'PUT'), { timeout: UPLOAD_TIMEOUT_MS })
      : api.put(blogUrl(id), { ...toApiFields(payload), remove_featured_image: Boolean(payload.remove_featured_image) })
    return normalizeBlog(unwrap(await withFormFieldErrors(request)))
  },

  async setStatus(id, status) {
    return normalizeBlog(unwrap(await withFormFieldErrors(api.patch(`${blogUrl(id)}/status`, { status }))))
  },

  async remove(id) {
    await api.delete(blogUrl(id))
  },

  uploadContentImage: (file) => uploadService.uploadImage(file),
}
