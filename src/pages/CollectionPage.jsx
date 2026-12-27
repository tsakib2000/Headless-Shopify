import { Link, useParams } from 'react-router'
import { useShopifyContent } from '@/content/useShopifyContent.js'
import LoadError from '@/components/LoadError.jsx'
import ProductGrid, { ProductGridSkeleton } from '@/components/ProductGrid.jsx'
import RichText from '@/components/RichText.jsx'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchCollection } from '@/lib/shopifyContent.js'
import NotFoundPage from './NotFoundPage.jsx'

function Collection({ handle }) {
  const { status, content: collection, message, retry } = useShopifyContent(fetchCollection, handle)
  if (status === 'missing') return <NotFoundPage />

  return (
    <section className="page-width min-h-[60svh] py-8 sm:py-12">
      {status === 'loading' && (
        <>
          <Skeleton className="h-16 max-w-md" />
          <ProductGridSkeleton className="mt-10" />
        </>
      )}
      {status === 'error' && <LoadError title="Unable to load collection" message={message} onRetry={retry} />}
      {status === 'ready' && (
        <>
          {collection.image && (
            <img
              src={collection.image.url}
              alt={collection.image.altText ?? ''}
              className="mb-8 aspect-[2] w-full rounded-3xl object-cover sm:mb-12 sm:aspect-[3.5]"
            />
          )}
          <h1 className="page-heading">{collection.title}</h1>
          {collection.descriptionHtml && <RichText html={collection.descriptionHtml} className="mt-5" />}
          {collection.products.length > 0 ? (
            <ProductGrid products={collection.products} className="mt-10" />
          ) : (
            <div className="mt-10 rounded-3xl border bg-card p-8 sm:p-12">
              <p className="text-muted-foreground">There are no products in this collection right now.</p>
              <Button asChild variant="outline" className="mt-5"><Link to="/shop">Shop all tech</Link></Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default function CollectionPage() {
  const { handle } = useParams()
  return <Collection key={handle} handle={handle} />
}
