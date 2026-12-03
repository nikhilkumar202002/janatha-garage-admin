import mark from '@/assets/brand/mark.png'

export default function FullPageLoader() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-app" role="status">
      <img src={mark} alt="" className="size-12 animate-pulse" />
      <span className="text-sm text-zinc-500">Loading admin panel…</span>
    </div>
  )
}
