import { api, UPLOAD_TIMEOUT_MS } from './api/axios'

/**
 * Laravel endpoint:
 *   POST /admin/uploads   multipart: image (JPG/PNG/WebP, max 5 MB)
 *     -> 201 { data: { url, path } }   url is absolute
 * Used by the TipTap editor for inline images.
 */
export const uploadService = {
  async uploadImage(file) {
    const form = new FormData()
    form.append('image', file)
    const { data: body } = await api.post('/admin/uploads', form, { timeout: UPLOAD_TIMEOUT_MS })
    const url = body?.data?.url ?? body?.url
    if (!url) throw new Error('The server did not return the uploaded image URL.')
    return { url, path: body?.data?.path ?? null }
  },
}
