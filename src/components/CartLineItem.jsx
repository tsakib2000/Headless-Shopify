import { Minus, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/formatMoney.js'

export default function CartLineItem({ line, disabled, onUpdate, onRemove, onProductClick }) {
  const { id, quantity, merchandise, cost } = line
  const { product, title: variantTitle, quantityRule } = merchandise
  const image = merchandise.image ?? product.featuredImage
  const { minimum, maximum, increment } = quantityRule
  const showVariant = variantTitle !== 'Default Title'
  const itemName = showVariant ? `${product.title}, ${variantTitle}` : product.title
  const lineTotal = cost.totalAmount

  return (
    <li className="grid grid-cols-[5rem_1fr] gap-x-4 gap-y-3 py-5 sm:grid-cols-[6rem_1fr_auto]">
      <div className="product-plinth row-span-2 aspect-square overflow-hidden rounded-xl">
        {image && (
          <img className="size-full object-contain p-1.5" src={image.url} alt={image.altText || product.title} loading="lazy" />
        )}
      </div>

      <div className="min-w-0">
        <h2 className="font-display leading-snug font-medium tracking-tight [overflow-wrap:anywhere]">
          <Link
            className="underline-offset-4 hover:text-primary hover:underline"
            to={`/products/${encodeURIComponent(product.handle)}`}
            onClick={onProductClick}
          >
            {product.title}
          </Link>
        </h2>
        {showVariant && <p className="mt-0.5 text-sm text-muted-foreground">{variantTitle}</p>}
        <p className="mt-1.5 text-sm font-semibold tabular-nums sm:hidden">{formatMoney(lineTotal.amount, lineTotal.currencyCode)}</p>
      </div>
      <p className="hidden text-right font-semibold tabular-nums sm:block">{formatMoney(lineTotal.amount, lineTotal.currencyCode)}</p>

      <div className="col-start-2 flex items-center justify-between gap-3 sm:col-span-2">
        <div className="inline-flex items-center rounded-full border bg-card p-0.5" role="group" aria-label={`Quantity for ${itemName}`}>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={disabled || quantity - increment < minimum}
            aria-label={`Decrease quantity of ${itemName}`}
            onClick={() => onUpdate(id, quantity - increment)}
          >
            <Minus />
          </Button>
          <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={disabled || (maximum !== null && quantity + increment > maximum)}
            aria-label={`Increase quantity of ${itemName}`}
            onClick={() => onUpdate(id, quantity + increment)}
          >
            <Plus />
          </Button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive"
          disabled={disabled}
          aria-label={`Remove ${itemName}`}
          onClick={() => onRemove(id)}
        >
          <Trash2 />
          Remove
        </Button>
      </div>
    </li>
  )
}
