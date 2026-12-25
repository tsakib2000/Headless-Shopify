import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <section className="page-width grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="font-mono text-sm text-primary">404</p>
        <h1 className="page-heading mt-3">Page not found</h1>
        <p className="mt-4 text-muted-foreground">That link went off the grid.</p>
        <Button asChild size="lg" className="mt-8"><Link to="/">Back to home</Link></Button>
      </div>
    </section>
  )
}
