import { requestStorefront } from './storefrontRequest.js'

export const productCardFields = `
        id
        handle
        title
        productType
        availableForSale
        featuredImage {
          url(transform: { maxWidth: 720 })
          altText
        }
        priceRange {
          minVariantPrice { amount currencyCode }
          maxVariantPrice { amount }
        }
`

const productsQuery = `
  query ShopProducts($after: String) {
    products(first: 100, after: $after) {
      nodes { ${productCardFields} }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`

const productDetailsQuery = `
  query ProductDetails($handle: String!, $after: String) {
    product(handle: $handle) {
      title
      description
      featuredImage {
        url(transform: { maxWidth: 1200 })
        altText
      }
      options {
        name
        optionValues { name }
      }
      variants(first: 100, after: $after) {
        nodes {
          id
          availableForSale
          selectedOptions { name value }
          price { amount currencyCode }
          quantityRule { minimum }
          image {
            url(transform: { maxWidth: 1200 })
            altText
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`

const newsletterMutation = `
  mutation SubscribeToNewsletter($email: String!) {
    customerEmailMarketingSubscribe(email: $email) {
      customerUserErrors { code }
    }
  }
`

export function fetchStorefront(query, variables, signal, version) {
  return requestStorefront({
    domain: import.meta.env.VITE_SHOPIFY_STORE_DOMAIN,
    token: import.meta.env.VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN,
  }, query, variables, signal, version)
}

export function nextPageCursor({ hasNextPage, endCursor }, previousCursor) {
  if (!hasNextPage) return null
  if (!endCursor || endCursor === previousCursor) {
    throw new Error('Shopify could not return the next page.')
  }
  return endCursor
}

export async function fetchShopProducts(signal) {
  const products = []
  let after = null

  do {
    const data = await fetchStorefront(productsQuery, { after }, signal)
    const { nodes, pageInfo } = data.products
    products.push(...nodes)
    after = nextPageCursor(pageInfo, after)
  } while (after)

  return products
}

export async function fetchProductByHandle(handle, signal) {
  const { product } = await fetchStorefront(productDetailsQuery, { handle, after: null }, signal)
  if (!product) return null

  const { variants: firstPage, ...details } = product
  const variants = [...firstPage.nodes]
  let after = nextPageCursor(firstPage.pageInfo, null)

  while (after) {
    const { product: nextProduct } = await fetchStorefront(productDetailsQuery, { handle, after }, signal)
    if (!nextProduct) return null

    variants.push(...nextProduct.variants.nodes)
    after = nextPageCursor(nextProduct.variants.pageInfo, after)
  }

  return { ...details, variants }
}

/** Subscribes an email address to marketing. Returns a message to show, or '' on success. */
export async function subscribeToNewsletter(email, signal) {
  // Shopify only offers this mutation on the unstable API version so far. Move it to a
  // dated version once it is released there.
  const { customerEmailMarketingSubscribe: result } = await fetchStorefront(newsletterMutation, { email }, signal, 'unstable')
  const codes = result.customerUserErrors.map(({ code }) => code)

  // An address that is already on the list needs nothing more from the visitor.
  if (codes.every((code) => code === 'TAKEN')) return ''
  if (codes.includes('INVALID')) return 'Enter a valid email address, like you@example.com.'
  throw new Error('Shopify could not subscribe this email address.')
}
