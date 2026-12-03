import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/utils/cn'

export default function BlogThumbnail({ src, alt = '', className }) {
  const [failed, setFailed] = useState(false)
  const base = cn('shrink-0 overflow-hidden rounded-md bg-zinc-100 ring-1 ring-zinc-200/70', className)
  if (!src || failed) {
    return (
      <span className={cn(base, 'flex items-center justify-center')} aria-hidden="true">
        <ImageOff className="size-4 text-zinc-400" />
      </span>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cn(base, 'object-cover')} />
}
