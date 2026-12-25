import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ProductCard, { ProductCardSkeleton } from '@/components/ProductCard.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/formatMoney.js'
import { fetchShopProducts } from '@/lib/shopify.js'
import { cn } from '@/lib/utils'
import SectionHeading from './SectionHeading.jsx'

const RAIL_SIZE = 8

function productPath(handle) {
  return `/products/${encodeURIComponent(handle)}`
}

/** Numbers come straight from the live Storefront catalog — nothing is invented. */
function catalogStats(products) {
  const categories = new Set(products.map(({ productType }) => productType.trim().toLowerCase()).filter(Boolean))
  const cheapest = products.reduce((min, product) =>
    !min || Number(product.priceRange.minVariantPrice.amount) < Number(min.priceRange.minVariantPrice.amount) ? product : min, null)
  return [
    { value: products.length, label: 'Products live' },
    { value: categories.size, label: 'Categories' },
    { value: products.filter(({ availableForSale }) => availableForSale).length, label: 'Ready to ship' },
    cheapest && {
      value: formatMoney(cheapest.priceRange.minVariantPrice.amount, cheapest.priceRange.minVariantPrice.currencyCode),
      label: 'Starting price',
      small: true,
    },
  ].filter(Boolean)
}

function Spotlight({ product }) {
  const { handle, title, productType, featuredImage, priceRange } = product
  return (
    <Link
      to={productPath(handle)}
      className="group grid-texture relative isolate grid min-h-[24rem] overflow-hidden rounded-3xl border bg-card p-6 sm:p-8 lg:row-span-2"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_60%_55%,oklch(0.93_0.21_121/14%),transparent_55%)]" />
      <div className="flex items-start justify-between gap-4">
        <Badge className="bg-primary text-primary-foreground">Spotlight</Badge>
        <span className="grid size-11 place-items-center rounded-full border bg-background/60 transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-5" />
        </span>
      </div>
      {featuredImage && (
        <div className="product-plinth mx-auto my-6 grid aspect-square w-full max-w-80 place-items-center overflow-hidden rounded-[2rem] shadow-[0_0_80px_oklch(0.93_0.21_121/18%)]">
          <img
            className="size-full object-contain p-6 motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
            src={featuredImage.url}
            alt={featuredImage.altText || title}
            loading="lazy"
          />
        </div>
      )}
      <div className="mt-auto">
        {productType && <p className="eyebrow">{productType}</p>}
        <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em] sm:text-4xl">{title}</h3>
        <p className="mt-2 text-muted-foreground tabular-nums">
          From {formatMoney(priceRange.minVariantPrice.amount, priceRange.minVariantPrice.currencyCode)}
        </p>
      </div>
    </Link>
  )
}

export default function CatalogSpotlight() {
  const [state, setState] = useState({ status: 'loading', products: [] })

  useEffect(() => {
    const controller = new AbortController()
    fetchShopProducts(controller.signal)
      .then((products) => {
        if (!controller.signal.aborted) setState({ status: 'ready', products })
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error', products: [] })
      })
    return () => controller.abort()
  }, [])

  const { status, products } = state
  // Stay quiet if the catalog is empty or unreachable; the shop page surfaces errors.
  if (status !== 'loading' && products.length === 0) return null

  const loading = status === 'loading'
  const spotlight = products.find(({ availableForSale, featuredImage }) => availableForSale && featuredImage) ?? products[0]
  const rail = products.filter((product) => product !== spotlight).slice(0, RAIL_SIZE)

  return (
    <section className="mt-20 sm:mt-28" aria-labelledby="spotlight-title">
      <div className="page-width">
        <SectionHeading
          id="spotlight-title"
          eyebrow="Live from the catalog"
          title="On the shelf now"
          action={(
            <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground">
              <Link to="/shop">Shop all <ArrowRight /></Link>
            </Button>
          )}
        />

        <div className="mt-8 grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          {loading ? <Skeleton className="min-h-[24rem] rounded-3xl lg:row-span-2" /> : <Spotlight product={spotlight} />}

          <dl className="grid grid-cols-2 gap-3 sm:gap-4 [&>div]:min-w-0">
            {(loading ? Array.from({ length: 4 }, () => null) : catalogStats(products)).map((stat, index) => (
              <div key={stat?.label ?? index} className="flex flex-col justify-between gap-6 rounded-2xl border bg-card p-5 sm:p-6">
                {stat ? (
                  <>
                    <dt className="eyebrow">{stat.label}</dt>
                    <dd className={cn('font-display font-semibold tracking-[-0.05em] tabular-nums [overflow-wrap:anywhere]', stat.small ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl')}>{stat.value}</dd>
                  </>
                ) : (
                  <>
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-10 w-2/3" />
                  </>
                )}
              </div>
            ))}
          </dl>
        </div>
      </div>

      {(loading || rail.length > 0) && (
        <div className="page-width mt-4">
          <ul
            className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-4 [scrollbar-width:thin] sm:gap-4"
            aria-label="More products"
          >
            {loading
              ? Array.from({ length: 4 }, (_, index) => (
                <li key={index} className="w-[46%] shrink-0 sm:w-[30%] lg:w-[23%]"><ProductCardSkeleton /></li>
              ))
              : rail.map(({ id, handle, title, productType, featuredImage, priceRange, availableForSale }) => (
                <li key={id} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-[23%]">
                  <Link aria-label={title} className="group block h-full rounded-2xl" to={productPath(handle)}>
                    <ProductCard
                      title={title}
                      category={productType}
                      imageUrl={featuredImage?.url}
                      imageAlt={featuredImage?.altText}
                      price={priceRange.minVariantPrice.amount}
                      currency={priceRange.minVariantPrice.currencyCode}
                      maxPrice={priceRange.maxVariantPrice.amount}
                      soldOut={!availableForSale}
                    />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      )}
    </section>
  )
}
