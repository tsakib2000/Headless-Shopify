import { Link } from 'react-router'
import ProductCard, { ProductCardSkeleton } from '@/components/ProductCard.jsx'
import { cn } from '@/lib/utils'

const gridClass = 'grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4'

export function ProductGridSkeleton({ className }) {
  return (
    <ul className={cn(gridClass, className)} role="status" aria-label="Loading products">
      {Array.from({ length: 8 }, (_, index) => <li key={index}><ProductCardSkeleton /></li>)}
    </ul>
  )
}

export default function ProductGrid({ products, linkState, className }) {
  return (
    <ul className={cn(gridClass, className)}>
      {products.map(({ id, handle, title, productType, featuredImage, priceRange, availableForSale }) => (
        <li key={id}>
          <Link
            aria-label={title}
            className="group block h-full rounded-2xl"
            state={linkState}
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
  )
}
