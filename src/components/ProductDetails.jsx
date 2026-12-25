import { Loader2, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '@/cart/useCart.js'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { formatMoney } from '@/lib/formatMoney.js'
import VariantPicker from './VariantPicker.jsx'

export default function ProductDetails({ product }) {
  const { title, description, featuredImage, options, variants } = product
  const [selectedId, setSelectedId] = useState(() =>
    (variants.find(({ availableForSale }) => availableForSale) ?? variants[0])?.id,
  )
  const [error, setError] = useState('')
  const { addItem, loading, busy, openDrawer } = useCart()
  const selectedVariant = variants.find(({ id }) => id === selectedId)
  const image = selectedVariant?.image ?? featuredImage
  const quantity = selectedVariant?.quantityRule?.minimum ?? 1
  const available = Boolean(selectedVariant?.availableForSale)

  function selectVariant(id) {
    setSelectedId(id)
    setError('')
  }

  async function addSelectedVariant() {
    if (busy || !available) return
    setError('')
    const result = await addItem(selectedVariant.id, quantity)
    if (!result) return
    if (result.error) setError(result.error)
    else openDrawer(result.warning || 'Added to cart.')
  }

  return (
    <article className={image ? 'grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10' : 'max-w-2xl'}>
      {image && (
        <div className="product-plinth relative overflow-hidden rounded-3xl lg:sticky lg:top-24">
          <img
            className="relative aspect-square w-full object-contain p-8 sm:p-14"
            src={image.url}
            alt={image.altText || title}
          />
        </div>
      )}

      <div className="lg:py-4">
        <h1 className="font-display text-[clamp(2rem,4.2vw,3.75rem)] leading-[1] font-semibold tracking-[-0.05em] [overflow-wrap:anywhere]">
          {title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center gap-3" role="status">
          {selectedVariant && (
            <p className="font-display text-3xl font-medium tabular-nums">
              {formatMoney(selectedVariant.price.amount, selectedVariant.price.currencyCode)}
            </p>
          )}
          <Badge
            variant="outline"
            className={available ? 'border-success/30 bg-success/10 text-success' : 'text-muted-foreground'}
          >
            <span className={`size-1.5 rounded-full ${available ? 'bg-success' : 'bg-muted-foreground'}`} />
            {selectedVariant ? (available ? 'In stock' : 'Sold out') : 'This variant is unavailable'}
          </Badge>
        </div>

        {variants.length > 1 && selectedVariant && (
          <>
            <Separator className="my-7" />
            <VariantPicker
              options={options}
              variants={variants}
              selectedVariant={selectedVariant}
              onSelect={selectVariant}
              disabled={busy}
            />
          </>
        )}

        <Button
          size="lg"
          className="mt-8 h-14 w-full text-base"
          disabled={loading || !available}
          aria-disabled={busy || undefined}
          onClick={addSelectedVariant}
        >
          {busy
            ? <><Loader2 className="animate-spin" /> Updating cart…</>
            : <><ShoppingBag /> {quantity > 1 ? `Add ${quantity} to cart` : 'Add to cart'}</>}
        </Button>
        {error && <p className="mt-3 text-sm text-destructive" role="alert">{error}</p>}

        {description && (
          <>
            <Separator className="my-8" />
            <h2 className="eyebrow">Overview</h2>
            <p className="mt-3 max-w-[60ch] leading-relaxed whitespace-pre-line text-muted-foreground">{description}</p>
          </>
        )}
      </div>
    </article>
  )
}
