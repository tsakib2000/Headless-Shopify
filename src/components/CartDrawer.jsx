import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { useCart } from '@/cart/useCart.js'
import { useCartLineActions } from '@/cart/useCartLineActions.js'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/formatMoney.js'
import CartLineItem from './CartLineItem.jsx'
import CheckoutButton from './CheckoutButton.jsx'

function Notice({ tone = 'info', children }) {
  const isError = tone === 'error'
  return (
    <p
      className={isError
        ? 'rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive'
        : 'rounded-lg border border-primary/20 bg-primary/10 px-3 py-2.5 text-sm text-primary'}
      role={isError ? 'alert' : 'status'}
    >
      {children}
    </p>
  )
}

function CartDrawerContents() {
  const { cart, loading, loadError, busy, checkingOut, retry, drawerNotice, closeDrawer } = useCart()
  const { feedback, changeQuantity, removeLine } = useCartLineActions()
  const hasItems = Boolean(cart?.lines.length)
  const ready = !loading && !loadError
  const notice = busy && !checkingOut ? 'Updating your cart…' : feedback?.warning || feedback?.success || drawerNotice

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6">
        {loading && (
          <div className="space-y-4 py-5" role="status" aria-label="Loading your cart">
            {[0, 1].map((key) => (
              <div key={key} className="flex gap-4">
                <Skeleton className="size-20 rounded-lg" />
                <div className="flex-1 space-y-2 pt-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}
        {loadError && (
          <div className="space-y-3 py-6 text-sm">
            <Notice tone="error">{loadError}</Notice>
            <Button variant="outline" onClick={retry}>Try again</Button>
          </div>
        )}
        {feedback?.error ? <Notice tone="error">{feedback.error}</Notice> : notice && <Notice>{notice}</Notice>}

        {ready && (hasItems ? (
          <ul className="divide-y" aria-label="Cart items">
            {cart.lines.map((line) => (
              <CartLineItem
                key={line.id}
                line={line}
                disabled={busy}
                onUpdate={changeQuantity}
                onRemove={removeLine}
                onProductClick={closeDrawer}
              />
            ))}
          </ul>
        ) : (
          <div className="grid min-h-64 place-items-center py-10 text-center">
            <div>
              <span className="mx-auto grid size-14 place-items-center rounded-full border bg-card text-muted-foreground">
                <ShoppingBag className="size-6" />
              </span>
              <p className="mt-4 font-display text-xl font-semibold tracking-tight">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">Find something worth carrying.</p>
            </div>
          </div>
        ))}
      </div>

      {ready && (
        <SheetFooter className="border-t bg-card/50 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
          {hasItems && (
            <>
              <dl className="mb-2 flex items-baseline justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Subtotal</dt>
                <dd className="font-display text-xl font-semibold tabular-nums">
                  {formatMoney(cart.subtotal.amount, cart.subtotal.currencyCode)}
                </dd>
              </dl>
              <p className="-mt-1 mb-2 text-xs text-muted-foreground">Shipping and taxes calculated at checkout.</p>
              <CheckoutButton />
            </>
          )}
          <Button asChild variant={hasItems ? 'ghost' : 'default'} size="lg" className="w-full">
            <Link to={hasItems ? '/cart' : '/shop'} onClick={closeDrawer}>
              {hasItems ? 'View full cart' : 'Continue shopping'}
            </Link>
          </Button>
        </SheetFooter>
      )}
    </>
  )
}

export default function CartDrawer() {
  const { cart, drawerNotice, closeDrawer } = useCart()
  const open = drawerNotice !== null
  const quantity = cart?.totalQuantity ?? 0

  return (
    <Sheet open={open} onOpenChange={(next) => { if (!next) closeDrawer() }}>
      <SheetContent className="w-full gap-0 bg-background sm:max-w-md">
        <SheetHeader className="border-b px-5 py-5 sm:px-6">
          <SheetTitle className="font-display text-2xl font-semibold tracking-[-0.04em]">Your cart</SheetTitle>
          <SheetDescription>{quantity} {quantity === 1 ? 'item' : 'items'}</SheetDescription>
        </SheetHeader>
        {open && <CartDrawerContents />}
      </SheetContent>
    </Sheet>
  )
}
