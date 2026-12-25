import { ArrowRight, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '@/cart/useCart.js'
import { Button } from '@/components/ui/button'

export default function CheckoutButton() {
  const { cart, busy, checkingOut, startCheckout } = useCart()
  const [error, setError] = useState('')

  async function openCheckout() {
    setError('')
    const result = await startCheckout()
    if (!result) return
    if (result.checkoutUrl) {
      window.location.assign(result.checkoutUrl)
    } else {
      setError(result.error || 'Shopify could not open checkout. Please try again.')
    }
  }

  return (
    <div>
      <Button size="lg" className="w-full" disabled={busy || !cart?.totalQuantity} onClick={openCheckout}>
        {checkingOut ? <><Loader2 className="animate-spin" /> Opening checkout…</> : <>Checkout <ArrowRight /></>}
      </Button>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  )
}
