import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/utils/cn'
import { IMAGE_UPLOAD } from '@/utils/constants'
import Button from './Button'

/**
 * Image picker with drag & drop and preview.
 * value: { file: File|null, url: string|null, previewUrl?: string|null }
 */
export default function ImageUpload({ value, onChange, error, id: idProp, accept = IMAGE_UPLOAD.accept, maxSizeMb = IMAGE_UPLOAD.maxSizeMb }) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState(null)
  // Object URLs are created when a file is picked and released when replaced.
  const previewRef = useRef(value?.previewUrl ?? null)
  useEffect(() => {
    previewRef.current = value?.previewUrl ?? null
  }, [value?.previewUrl])
  useEffect(() => () => previewRef.current && URL.revokeObjectURL(previewRef.current), [])

  const preview = value?.previewUrl ?? value?.url ?? null

  const emit = (next) => {
    if (value?.previewUrl && value.previewUrl !== next.previewUrl) URL.revokeObjectURL(value.previewUrl)
    onChange(next)
  }

  const pick = (file) => {
    if (!file) return
    if (!accept.includes(file.type)) {
      setLocalError('Use a JPG, PNG or WebP image.')
      return
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setLocalError(`Image must be smaller than ${maxSizeMb} MB.`)
      return
    }
    setLocalError(null)
    emit({ file, url: null, previewUrl: URL.createObjectURL(file) })
  }

  const shownError = localError || error

  return (
    <div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept.join(',')}
        className="sr-only"
        onChange={(event) => {
          pick(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {preview ? (
        <div className="overflow-hidden rounded-lg border border-zinc-200">
          <img src={preview} alt="Featured image preview" className="aspect-[16/9] w-full bg-zinc-100 object-cover" />
          <div className="flex items-center justify-between gap-2 border-t border-zinc-100 bg-white px-3 py-2">
            <p className="truncate text-xs text-zinc-500">{value?.file?.name ?? 'Current image'}</p>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" leftIcon={RefreshCw} onClick={() => inputRef.current?.click()}>
                Replace
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={Trash2}
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => {
                  setLocalError(null)
                  emit({ file: null, url: null, previewUrl: null })
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            pick(event.dataTransfer.files?.[0])
          }}
          className={cn(
            'flex aspect-[16/9] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 text-center transition-colors',
            dragging ? 'border-brand-400 bg-brand-50' : shownError ? 'border-red-300 bg-red-50/40' : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300',
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-white ring-1 ring-zinc-200">
            <ImagePlus className="size-5 text-zinc-500" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium text-zinc-800">
            <span className="text-brand-600">Click to upload</span> or drag and drop
          </span>
          <span className="text-xs text-zinc-500">JPG, PNG or WebP · up to {maxSizeMb} MB · 1200×675 recommended</span>
        </label>
      )}
      {shownError && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {shownError}
        </p>
      )}
    </div>
  )
}
