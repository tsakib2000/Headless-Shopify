import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { loginUrl, useAccount } from '@/account/useAccount.js'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/formatMoney.js'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

// PARTIALLY_FULFILLED -> Partially fulfilled
function readableStatus(status) {
  const text = status?.toLowerCase().replaceAll('_', ' ') ?? ''
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function SignedOut({ message }) {
  return (
    <div className="max-w-xl">
      <h1 className="page-heading">Log in</h1>
      {message && <p role="alert" className="mt-6 text-destructive">{message}</p>}
      <p className="mt-6 text-lg/relaxed text-muted-foreground">
        Enter your email on the next screen and Shopify will send you a one-time code. There’s no password to
        remember, and new customers get an account automatically.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg"><a href={loginUrl}>Continue to log in</a></Button>
        <Button asChild size="lg" variant="outline"><Link to="/shop">Shop all tech</Link></Button>
      </div>
    </div>
  )
}

function Orders({ orders }) {
  if (!orders.length) {
    return (
      <div className="mt-6 rounded-2xl border bg-card p-6 sm:p-8">
        <p className="text-muted-foreground">You haven’t ordered anything yet. Your orders will show up here.</p>
        <Button asChild className="mt-5"><Link to="/shop">Shop all tech</Link></Button>
      </div>
    )
  }

  return (
    <ul className="mt-6 divide-y rounded-2xl border bg-card">
      {orders.map((order) => (
        <li key={order.id} className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-[-0.03em]">Order {order.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Placed {dateFormat.format(new Date(order.processedAt))}.{' '}
              {[order.financialStatus, order.fulfillmentStatus].filter(Boolean).map(readableStatus).join(', ')}
            </p>
            <p className="mt-2 text-sm">
              {order.items.map(({ title, quantity }) => (quantity > 1 ? `${quantity} × ${title}` : title)).join(', ')}
            </p>
          </div>
          <div className="flex items-center justify-between gap-5 sm:justify-end">
            <span className="font-medium tabular-nums">
              {formatMoney(order.totalPrice.amount, order.totalPrice.currencyCode)}
            </span>
            <Button asChild variant="outline" size="sm">
              <a href={order.statusPageUrl} aria-label={`View order ${order.name}`}>View order</a>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}

function SignedIn() {
  const { endSession } = useAccount()
  const [customer, setCustomer] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch('/api/account/customer', { signal: controller.signal })
        const data = await response.json()
        if (controller.signal.aborted) return
        if (response.status === 401) endSession()
        else if (!response.ok) setError(data.error)
        else setCustomer(data.customer)
      } catch {
        if (!controller.signal.aborted) setError('Could not load your account. Check the connection and try again.')
      }
    }

    load()
    return () => controller.abort()
  }, [attempt, endSession])

  function retry() {
    setError('')
    setAttempt((value) => value + 1)
  }

  async function logOut() {
    setLoggingOut(true)
    try {
      const response = await fetch('/api/account/logout', { method: 'POST' })
      const { url } = await response.json()
      window.location.assign(url)
    } catch {
      setLoggingOut(false)
      setError('Could not log you out. Check the connection and try again.')
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="page-heading">{customer?.firstName ? `Hi, ${customer.firstName}` : 'Your account'}</h1>
          {customer?.email && <p className="mt-4 text-muted-foreground">{customer.email}</p>}
        </div>
        <Button variant="outline" onClick={logOut} disabled={loggingOut}>
          {loggingOut ? 'Logging out…' : 'Log out'}
        </Button>
      </div>

      {error && (
        <div role="alert" className="mt-8 flex flex-wrap items-center gap-4">
          <p className="text-destructive">{error}</p>
          <Button variant="outline" size="sm" onClick={retry}>Try again</Button>
        </div>
      )}

      {(customer || !error) && (
        <section className="mt-12" aria-labelledby="orders-title" aria-busy={!customer}>
          <h2 id="orders-title" className="font-display text-2xl font-semibold tracking-[-0.04em]">Orders</h2>
          {customer ? <Orders orders={customer.orders} /> : <Skeleton className="mt-6 h-40 rounded-2xl" />}
        </section>
      )}
    </>
  )
}

export default function AccountPage() {
  const { signedIn } = useAccount()
  const [searchParams] = useSearchParams()
  const message = searchParams.get('error') === 'login' ? 'We couldn’t log you in. Please try again.' : ''

  return (
    <div className="page-width min-h-[60svh] py-10 sm:py-16">
      {signedIn === null && <Skeleton className="h-16 max-w-md rounded-2xl" />}
      {signedIn === false && <SignedOut message={message} />}
      {signedIn && <SignedIn />}
    </div>
  )
}
