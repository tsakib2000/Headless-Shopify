import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/** Netlify Forms stores the message. The form is registered in public/contact-form.html. */
async function sendMessage(form) {
  // The local server answers every request with a page, which would look like success.
  if (import.meta.env.DEV) throw new Error('Messages can only be sent from the deployed site.')
  const response = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(new FormData(form)).toString(),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Message was not accepted (${response.status}).`)
}

export default function ContactForm({ className }) {
  const [status, setStatus] = useState('idle')

  async function handleSubmit(event) {
    event.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    try {
      await sendMessage(event.currentTarget)
      setStatus('sent')
    } catch (error) {
      console.error(error)
      setStatus('failed')
    }
  }

  return (
    <div className={className}>
      {status !== 'sent' && (
        <form name="contact" onSubmit={handleSubmit} className="max-w-xl space-y-5">
          <input type="hidden" name="form-name" value="contact" />
          {/* People never see this field, so anything typed in it comes from a bot. */}
          <div className="hidden" aria-hidden="true">
            <label>Company <input name="company" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-2 block text-sm font-medium">Name</label>
              <Input id="contact-name" name="name" required maxLength={100} autoComplete="name" className="h-12 rounded-xl px-4" />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-2 block text-sm font-medium">Email</label>
              <Input id="contact-email" type="email" name="email" required maxLength={254} autoComplete="email" className="h-12 rounded-xl px-4" />
            </div>
          </div>
          <div>
            <label htmlFor="contact-message" className="mb-2 block text-sm font-medium">Message</label>
            <textarea
              id="contact-message"
              name="message"
              required
              maxLength={5000}
              rows={6}
              className="w-full rounded-xl border border-input bg-input/30 px-4 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
            />
          </div>
          <Button type="submit" size="lg" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </Button>
        </form>
      )}
      <div role="status">
        {status === 'sent' && <p className="text-lg font-medium text-primary">Message sent. We’ll reply to you by email.</p>}
        {status === 'failed' && <p className="mt-4 text-sm text-destructive">Your message wasn’t sent. Please try again.</p>}
      </div>
    </div>
  )
}
