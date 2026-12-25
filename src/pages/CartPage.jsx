import { useEffect } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useCart } from '@/cart/useCart.js'
import { useCartLineActions } from '@/cart/useCartLineActions.js'
import CartLineItem from '@/components/CartLineItem.jsx'
import CheckoutButton from '@/components/CheckoutButton.jsx'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/formatMoney.js'

export default function CartPage() {
  const { cart, loading, loadError, busy, checkingOut, retry } = useCart()
  const { feedback, changeQuantity, removeLine } = useCartLineActions()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <section className="page-width py-8 sm:py-12" aria-labelledby="cart-title">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 id="cart-title" className="page-heading">Your cart</h1>
        <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground"><Link to="/shop">Continue shopping <ArrowRight /></Link></Button>
      </div>

      {loading && <p className="mt-7 text-muted-foreground" role="status">Loading your cart…</p>}
      {loadError && (
        <div className="mt-7 rounded-2xl border bg-card p-6">
          <p className="text-destructive" role="alert">{loadError}</p>
          <Button variant="outline" className="mt-4" onClick={retry}>Try again</Button>
        </div>
      )}
      {busy && !checkingOut && <p className="mt-5 text-sm text-muted-foreground" role="status">Updating your cart…</p>}
      {feedback?.error && <p className="mt-5 text-sm text-destructive" role="alert">{feedback.error}</p>}
      {feedback && !feedback.error && (
        <p className="mt-5 text-sm text-muted-foreground" role="status">{feedback.warning || feedback.success}</p>
      )}

      {!loading && !loadError && (
        cart?.lines.length ? (
          <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.45fr)] lg:gap-9">
            <ul className="divide-y rounded-3xl border bg-card px-5 sm:px-7" aria-label="Cart items">
              {cart.lines.map((line) => (
                <CartLineItem key={line.id} line={line} disabled={busy} onUpdate={changeQuantity} onRemove={removeLine} />
              ))}
            </ul>
            <aside className="rounded-3xl border bg-card p-6 sm:p-7 lg:sticky lg:top-24" aria-labelledby="summary-title">
              <h2 id="summary-title" className="font-display text-2xl font-semibold tracking-[-0.04em]">Order summary</h2>
              <dl className="mt-4 space-y-3">
                <div className="flex items-baseline justify-between gap-4 text-sm text-muted-foreground">
                  <dt>Items</dt>
                  <dd>{cart.totalQuantity}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t pt-3 text-base font-semibold text-foreground tabular-nums">
                  <dt>Subtotal</dt>
                  <dd>{formatMoney(cart.subtotal.amount, cart.subtotal.currencyCode)}</dd>
                </div>
              </dl>
              <div className="mt-5">
                <CheckoutButton />
              </div>
            </aside>
          </div>
        ) : (
          <div className="mt-7 rounded-3xl border bg-card px-5 py-16 text-center">
            <p className="font-display text-2xl font-semibold tracking-tight">Your cart is empty</p>
            <Button asChild size="lg" className="mt-6"><Link to="/shop">Start shopping</Link></Button>
          </div>
        )
      )}
    </section>
  )
}
