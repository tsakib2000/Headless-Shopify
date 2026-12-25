import { ArrowUpRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/formatMoney.js'

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card" aria-hidden="true">
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-4 h-4 w-1/4" />
      </div>
    </div>
  )
}

export default function ProductCard({
  title,
  category,
  imageUrl,
  imageAlt,
  price,
  currency,
  maxPrice = price,
  soldOut = false,
}) {
  const formattedPrice = formatMoney(price, currency)
  const priceLabel = Number(price) === Number(maxPrice) ? formattedPrice : `From ${formattedPrice}`

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-colors duration-300 group-hover:border-primary/40">
      <div className="relative p-2">
        <div className="product-plinth relative aspect-square overflow-hidden rounded-xl">
        {imageUrl ? (
          <img
            className="size-full object-contain p-5 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
            src={imageUrl}
            alt={imageAlt || title}
            loading="lazy"
          />
        ) : (
          <div className="grid size-full place-items-center text-xs text-zinc-500" aria-hidden="true">
            Image unavailable
          </div>
        )}
        </div>
        {soldOut && <Badge variant="secondary" className="absolute top-4 left-4">Sold out</Badge>}
        <span
          aria-hidden="true"
          className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-all duration-300 group-hover:opacity-100 motion-safe:translate-y-1 motion-safe:group-hover:translate-y-0"
        >
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="flex flex-1 flex-col px-4 pt-2 pb-4">
        {category && <p className="eyebrow mb-1.5">{category}</p>}
        <h2 className="font-display leading-snug font-medium tracking-tight [overflow-wrap:anywhere] sm:text-lg">{title}</h2>
        <p className="mt-auto pt-3 text-sm font-semibold tabular-nums">{priceLabel}</p>
      </div>
    </article>
  )
}
