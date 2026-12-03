import { Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button, FormField, Input, Modal } from '@/components/ui'
import { IMAGE_UPLOAD } from '@/utils/constants'
import { parseApiError } from '@/utils/errors'

const isSafeUrl = (value) => /^(https?:\/\/|mailto:|tel:|\/)/i.test(value)

export function LinkDialog({ open, initialUrl = '', onSubmit, onClose }) {
  const [url, setUrl] = useState(initialUrl)
  const [newTab, setNewTab] = useState(false)
  const [error, setError] = useState(null)

  const submit = (event) => {
    event.preventDefault()
    const value = url.trim()
    if (value && !isSafeUrl(value)) {
      setError('Enter a full URL starting with https://, mailto:, tel: or /')
      return
    }
    onSubmit({ url: value, newTab })
  }

  return (
    <Modal open={open} onClose={onClose} title={initialUrl ? 'Edit link' : 'Insert link'}>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <FormField id="link-url" label="URL" error={error} hint="Leave empty to remove the link.">
          <Input
            id="link-url"
            value={url}
            placeholder="https://"
            error={error}
            onChange={(event) => {
              setUrl(event.target.value)
              setError(null)
            }}
            data-autofocus
          />
        </FormField>
        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input type="checkbox" checked={newTab} onChange={(event) => setNewTab(event.target.checked)} className="size-4 rounded border-zinc-300 accent-brand-500" />
          Open in a new tab
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Apply</Button>
        </div>
      </form>
    </Modal>
  )
}

export function ImageDialog({ open, onSubmit, onClose, onUpload }) {
  const [url, setUrl] = useState('')
  const [alt, setAlt] = useState('')
  const [error, setError] = useState(null)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    if (!IMAGE_UPLOAD.accept.includes(file.type)) return setError('Use a JPG, PNG or WebP image.')
    if (file.size > IMAGE_UPLOAD.maxSizeMb * 1024 * 1024) return setError(`Image must be smaller than ${IMAGE_UPLOAD.maxSizeMb} MB.`)
    setUploading(true)
    setError(null)
    try {
      const { url: uploaded } = await onUpload(file)
      setUrl(uploaded)
    } catch (uploadError) {
      const { message, fieldErrors } = parseApiError(uploadError, 'Upload failed. Please try again.')
      setError(fieldErrors.image ?? message)
    } finally {
      setUploading(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    const value = url.trim()
    if (!value) return setError('Upload an image or enter an image URL.')
    if (!/^(https?:\/\/|\/)/i.test(value)) return setError('Enter a valid image URL.')
    if (!alt.trim()) return setError('Alt text helps accessibility and SEO. Please describe the image.')
    onSubmit({ src: value, alt: alt.trim() })
  }

  return (
    <Modal open={open} onClose={uploading ? undefined : onClose} title="Insert image" className="max-w-lg">
      <form onSubmit={submit} className="mt-4 space-y-4">
        <input ref={fileRef} type="file" accept={IMAGE_UPLOAD.accept.join(',')} className="sr-only" onChange={(event) => {
            handleFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <div className="flex items-center gap-3">
          <Button variant="secondary" leftIcon={Upload} isLoading={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? 'Uploading…' : 'Upload image'}
          </Button>
          <span className="text-xs text-zinc-500">JPG, PNG or WebP up to {IMAGE_UPLOAD.maxSizeMb} MB, or paste an image URL below</span>
        </div>
        {url && /^(https?:|\/)/.test(url) && (
          <img src={url} alt="" className="max-h-48 w-full rounded-md border border-zinc-200 bg-zinc-50 object-contain" />
        )}
        <FormField id="image-url" label="Image URL">
          <Input id="image-url" value={url} placeholder="https://" onChange={(event) => setUrl(event.target.value)} disabled={uploading} />
        </FormField>
        <FormField id="image-alt" label="Alt text" required>
          <Input id="image-alt" value={alt} placeholder="Describe the image" onChange={(event) => setAlt(event.target.value)} />
        </FormField>
        {error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button type="submit" disabled={uploading}>
            Insert image
          </Button>
        </div>
      </form>
    </Modal>
  )
}
