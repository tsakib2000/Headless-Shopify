import { Link } from 'react-router'
import { resolveStoreLink } from '@/lib/storeLinks.js'

/** A link whose address comes from Shopify admin. */
export default function StoreLink({ url, children, ...props }) {
  const target = resolveStoreLink(url)
  if (!target) return null
  return target.to
    ? <Link {...props} to={target.to}>{children}</Link>
    : <a {...props} href={target.href}>{children}</a>
}
