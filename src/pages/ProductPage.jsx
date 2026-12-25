import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import ProductDetails from '@/components/ProductDetails.jsx'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchProductByHandle } from '@/lib/shopify.js'

function ProductPageContent({ handle }) {
  const { state } = useLocation()
  const [result, setResult] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [handle])

  useEffect(() => {
    const controller = new AbortController()

    async function loadProduct() {
      try {
        const product = await fetchProductByHandle(handle, controller.signal)
        if (!controller.signal.aborted) {
          setResult(product ? { status: 'ready', product } : { status: 'missing' })
        }
      } catch (error) {
        if (!controller.signal.aborted) setResult({ status: 'error', message: error.message })
      }
    }

    loadProduct()
    return () => controller.abort()
  }, [handle, attempt])

  function retry() {
    setResult({ status: 'loading' })
    setAttempt((value) => value + 1)
  }

  return (
    <div className="page-width py-8 sm:py-10">
      <Button asChild variant="ghost" size="sm" className="mb-6 -ml-3 text-muted-foreground hover:text-foreground">
        <Link to={{ pathname: '/shop', search: state?.shopSearch }}><ArrowLeft /> Back to shop</Link>
      </Button>
      {result.status === 'loading' && (
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10" role="status" aria-label="Loading product">
          <Skeleton className="aspect-square rounded-3xl" />
          <div className="space-y-4 lg:py-4">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="mt-10 h-14 w-full rounded-full" />
          </div>
        </div>
      )}
      {result.status === 'ready' && <ProductDetails product={result.product} />}
      {result.status === 'missing' && <h1 className="page-heading">Product not found</h1>}
      {result.status === 'error' && (
        <>
          <h1 className="page-heading">Unable to load product</h1>
          <p className="mt-4 text-destructive" role="alert">{result.message}</p>
          <Button variant="outline" className="mt-4" onClick={retry}>Try again</Button>
        </>
      )}
    </div>
  )
}

export default function ProductPage() {
  const { handle } = useParams()
  return <ProductPageContent key={handle} handle={handle} />
}
