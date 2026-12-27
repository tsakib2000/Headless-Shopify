const storeHost = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN?.trim().toLowerCase()

/**
 * Turns a link from Shopify admin into { to } for a page on this site, or { href } for
 * anything else. Links to the Online Store always become pages on this site.
 */
export function resolveStoreLink(link) {
  if (!link) return null
  // In-page anchors, mailto: and tel: links are already correct.
  if (link.startsWith('#') || /^(mailto|tel):/i.test(link)) return { href: link }
  if (!URL.canParse(link, `https://${storeHost}`)) return null

  const url = new URL(link, `https://${storeHost}`)
  if (!/^https?:$/.test(url.protocol)) return null

  // Shopify hosts the customer account. The order list has its own page here.
  if (url.hostname === 'shopify.com' && /^\/\d+\/account(\/orders)?\/?$/.test(url.pathname)) return { to: '/account' }
  if (url.hostname !== storeHost && url.host !== window.location.host) return { href: url.href }

  const path = url.pathname.replace(/^\/[a-z]{2}(-[a-z]{2})?(?=\/|$)/i, '').replace(/\/+$/, '') || '/'
  const product = path.match(/\/products\/([^/]+)$/)
  if (product) return { to: `/products/${product[1]}` }
  if (path === '/collections/all') return { to: '/shop' }
  if (path === '/search') {
    const query = url.searchParams.get('q')
    return { to: query ? `/shop?${new URLSearchParams({ q: query })}` : '/shop#catalog-search' }
  }
  if (path.startsWith('/account')) return { to: '/account' }
  return { to: `${path}${url.search}${url.hash}` }
}
