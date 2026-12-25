import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { Search } from 'lucide-react'
import ProductCard, { ProductCardSkeleton } from '@/components/ProductCard.jsx'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { fetchShopProducts } from '@/lib/shopify.js'
import { cn } from '@/lib/utils'

const chipClass = (active) => cn(
  'shrink-0 rounded-full border px-4 py-2 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground',
  active ? 'border-primary bg-primary text-primary-foreground hover:text-primary-foreground' : 'border-transparent hover:bg-secondary',
)

export default function ShopPage() {
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()
  const { hash, key, search } = useLocation()
  const searchInput = useRef(null)
  const category = searchParams.get('category')?.trim().toLowerCase() ?? ''
  const query = searchParams.get('q') ?? ''
  const searchTerm = query.trim().toLowerCase()
  const products = catalog ?? []
  const categories = new Map()

  for (const { productType } of products) {
    const label = productType.trim()
    if (label) categories.set(label.toLowerCase(), label)
  }

  const results = products.filter(({ title, productType }) =>
    (!category || productType.trim().toLowerCase() === category) &&
    `${title} ${productType}`.toLowerCase().includes(searchTerm),
  )
  const catalogTitle = categories.get(category) ?? 'Shop all tech'

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        const nextProducts = await fetchShopProducts(controller.signal)
        if (!controller.signal.aborted) setCatalog(nextProducts)
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message)
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    if (hash === '#catalog-search' && catalog) searchInput.current.focus()
  }, [catalog, hash, key])

  function updateSearch(event) {
    const value = event.target.value
    const nextParams = new URLSearchParams(searchParams)
    if (value) nextParams.set('q', value)
    else nextParams.delete('q')
    setSearchParams(nextParams, { replace: true, preventScrollReset: true })
  }

  function categoryLink(id) {
    const nextParams = new URLSearchParams()
    if (id) nextParams.set('category', id)
    if (query) nextParams.set('q', query)
    const search = nextParams.toString()
    return search ? `/shop?${search}` : '/shop'
  }

  function retry() {
    setError('')
    setAttempt((value) => value + 1)
  }

  return (
    <section className="page-width py-8 sm:py-12" aria-labelledby="shop-title">
      <p className="eyebrow">Catalog</p>
      <h1 id="shop-title" className="page-heading mt-3">{catalogTitle}</h1>

      {error && (
        <div className="mt-7 rounded-2xl border bg-card p-6">
          <p className="text-destructive" role="alert">{error}</p>
          <Button variant="outline" className="mt-4" onClick={retry}>Try again</Button>
        </div>
      )}
      {!catalog && !error && (
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Loading products">
          {Array.from({ length: 8 }, (_, index) => <li key={index}><ProductCardSkeleton /></li>)}
        </ul>
      )}

      {catalog && (
        <>
          <div className="sticky top-16 z-30 -mx-2 mt-8 flex flex-col gap-4 rounded-2xl border bg-background/80 p-2 backdrop-blur-xl lg:flex-row lg:items-center">
            <label className="sr-only" htmlFor="catalog-search">Search products</label>
            <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              className="h-11 rounded-full bg-card pl-10"
              ref={searchInput}
              id="catalog-search"
              type="search"
              value={query}
              onChange={updateSearch}
              placeholder="Search products"
            />
            </div>
            {(categories.size > 0 || category) && (
              <nav className="flex gap-1.5 overflow-x-auto px-1 text-sm font-medium lg:px-0" aria-label="Filter by product type">
                <Link className={chipClass(!category)} to={categoryLink()} aria-current={category ? undefined : 'true'}>All products</Link>
                {[...categories].map(([id, label]) => (
                  <Link key={id} className={chipClass(category === id)} to={categoryLink(id)} aria-current={category === id ? 'true' : undefined}>
                    {label}
                  </Link>
                ))}
              </nav>
            )}
          </div>
          <p className="mt-6 font-mono text-xs text-muted-foreground" role="status">
            {products.length === 0
              ? 'No products are published to this storefront yet.'
              : `${results.length} ${results.length === 1 ? 'product' : 'products'}${results.length === 0 ? ' match your filters' : ''}`}
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {results.map(({ id, handle, title, productType, featuredImage, priceRange, availableForSale }) => (
              <li key={id}>
                <Link
                  aria-label={title}
                  className="group block h-full rounded-2xl"
                  state={{ shopSearch: search }}
                  to={`/products/${encodeURIComponent(handle)}`}
                >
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
          {products.length > 0 && results.length === 0 && (
            <div className="mt-4 rounded-3xl border bg-card p-8 text-center sm:p-12">
              <p className="text-muted-foreground">Try a different search or browse the full catalog.</p>
              <Button asChild variant="outline" className="mt-5"><Link to="/shop">Clear filters</Link></Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
