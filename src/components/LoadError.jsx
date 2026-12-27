import { Button } from '@/components/ui/button'

export default function LoadError({ title, message, onRetry }) {
  return (
    <>
      <h1 className="page-heading">{title}</h1>
      <p className="mt-4 text-destructive" role="alert">{message}</p>
      <Button variant="outline" className="mt-4" onClick={onRetry}>Try again</Button>
    </>
  )
}
