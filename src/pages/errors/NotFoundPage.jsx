import { ArrowLeft, Compass } from 'lucide-react'
import { Button, Card, EmptyState } from '@/components/ui'
import { PATHS } from '@/routes/paths'

export default function NotFoundPage() {
  return (
    <Card>
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you're looking for doesn't exist or has been moved."
        action={
          <Button to={PATHS.dashboard} variant="secondary" leftIcon={ArrowLeft}>
            Back to dashboard
          </Button>
        }
      />
    </Card>
  )
}
