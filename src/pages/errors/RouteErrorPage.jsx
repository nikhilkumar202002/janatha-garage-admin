import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button, ErrorState } from '@/components/ui'

/** Last-resort boundary for errors thrown while rendering a route. */
export default function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error?.message
  if (import.meta.env.DEV) console.error(error)

  return (
    <div className="flex min-h-svh items-center justify-center bg-app p-6">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white">
        <ErrorState title="Unexpected error" message={message || 'The page failed to load.'} />
        <div className="flex justify-center pb-8">
          <Button onClick={() => window.location.assign(import.meta.env.BASE_URL)}>Reload admin panel</Button>
        </div>
      </div>
    </div>
  )
}
