import { useLocation } from 'react-router'
import { resolveStoreLink } from '@/lib/storeLinks.js'

/** Returns a function that says whether a Shopify menu link points at the page being viewed. */
export function useIsCurrentPage() {
  const { pathname, search } = useLocation()
  const category = new URLSearchParams(search).get('category')
  const currentPage = category ? `${pathname}?category=${category}` : pathname
  return (url) => resolveStoreLink(url)?.to?.split('#')[0] === currentPage
}
