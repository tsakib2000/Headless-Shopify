import { Link } from 'react-router'
import { useShopifyContent } from '@/content/useShopifyContent.js'
import LoadError from '@/components/LoadError.jsx'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchCollections } from '@/lib/shopifyContent.js'

const loadCollections = (_handle, signal) => fetchCollections(signal)

export default function CollectionsPage() {
  const { status, content: collections, message, retry } = useShopifyContent(loadCollections, 'collections')

  return (
    <section className="page-width min-h-[60svh] py-8 sm:py-12">
      {status === 'error' ? (
        <LoadError title="Unable to load collections" message={message} onRetry={retry} />
      ) : (
        <>
          <h1 className="page-heading">Collections</h1>
          {status === 'ready' && collections.length === 0 && (
            <p className="mt-6 text-muted-foreground">There are no collections to browse yet.</p>
          )}
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {status === 'loading' && Array.from({ length: 3 }, (_, index) => (
              <li key={index}><Skeleton className="aspect-[4/3] rounded-3xl" /></li>
            ))}
            {status === 'ready' && collections.map(({ id, handle, title, description, image }) => (
              <li key={id}>
                <Link to={`/collections/${encodeURIComponent(handle)}`} className="group block overflow-hidden rounded-3xl border bg-card transition-colors hover:border-primary/40">
                  <div className="product-plinth aspect-[4/3]">
                    {image && <img src={image.url} alt={image.altText ?? ''} loading="lazy" className="size-full object-cover" />}
                  </div>
                  <div className="p-5 sm:p-6">
                    <h2 className="font-display text-2xl font-semibold tracking-[-0.04em]">{title}</h2>
                    {description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{description}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
