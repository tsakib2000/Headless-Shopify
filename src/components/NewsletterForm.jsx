import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { subscribeToNewsletter } from '@/lib/shopify.js'

export default function NewsletterForm() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (status === 'sending') return
    const email = new FormData(event.currentTarget).get('email').trim()
    setStatus('sending')
    setError('')

    try {
      const problem = await subscribeToNewsletter(email, AbortSignal.timeout(15000))
      setError(problem)
      setStatus(problem ? 'idle' : 'subscribed')
    } catch {
      setError('Could not sign you up right now. Please try again.')
      setStatus('idle')
    }
  }

  return (
    <div className="mt-6 max-w-md">
      {status !== 'subscribed' && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <label htmlFor="newsletter-email" className="sr-only">Email address</label>
          <Input
            id="newsletter-email"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="h-12 rounded-full bg-background px-5"
            aria-invalid={error ? true : undefined}
            aria-describedby="newsletter-message"
          />
          <Button type="submit" size="lg" className="shrink-0" disabled={status === 'sending'}>
            {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
          </Button>
        </form>
      )}
      <div id="newsletter-message" role="status" className="text-sm">
        {error && <p className="mt-3 text-destructive">{error}</p>}
        {status === 'subscribed' && <p className="text-base font-medium text-primary">You’re subscribed. Watch your inbox for new drops.</p>}
        {!error && status !== 'subscribed' && (
          <p className="mt-3 text-muted-foreground">We’ll only email you about products and offers. Unsubscribe anytime.</p>
        )}
      </div>
    </div>
  )
}
