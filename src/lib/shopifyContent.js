import { fetchStorefront, nextPageCursor, productCardFields } from './shopify.js'

const policyNames = ['privacyPolicy', 'refundPolicy', 'shippingPolicy', 'termsOfService', 'subscriptionPolicy']

// Shopify finds menus by handle. These are the handles of the menus named
// "Main menu", "Footer menu" and "Customer account main menu" in Content > Menus.
const navigationQuery = `
  query StoreNavigation {
    header: menu(handle: "main-menu") { ...MenuLinks }
    footer: menu(handle: "footer") { ...MenuLinks }
    account: menu(handle: "customer-account-main-menu") { ...MenuLinks }
    shop { ${policyNames.map((name) => `${name} { id title handle }`).join('\n')} }
  }
  fragment MenuLinks on Menu {
    items { id title type url items { id title type url items { id title type url } } }
  }
`

const policiesQuery = `
  query StorePolicies {
    shop { ${policyNames.map((name) => `${name} { title handle body }`).join('\n')} }
  }
`

const pageQuery = `
  query StorePage($handle: String!) {
    page(handle: $handle) { title body }
  }
`

const collectionsQuery = `
  query StoreCollections($after: String) {
    collections(first: 100, after: $after, sortKey: TITLE) {
      nodes {
        id
        handle
        title
        description
        image { url(transform: { maxWidth: 900 }) altText }
        products(first: 1) { nodes { featuredImage { url(transform: { maxWidth: 900 }) altText } } }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`

const collectionQuery = `
  query StoreCollection($handle: String!, $after: String) {
    collection(handle: $handle) {
      title
      descriptionHtml
      image { url(transform: { maxWidth: 1800 }) altText }
      products(first: 100, after: $after) {
        nodes { ${productCardFields} }
        pageInfo { hasNextPage endCursor }
      }
    }
  }
`

// This site has no blog, so blog links would lead nowhere.
const supported = ({ type }) => type !== 'BLOG' && type !== 'ARTICLE'

function menuLinks(items = []) {
  return items.filter(supported).map(({ id, title, url, items: children }) => ({
    id,
    title,
    url,
    children: menuLinks(children),
  }))
}

export async function fetchNavigation(signal) {
  const { header, footer, account, shop } = await fetchStorefront(navigationQuery, {}, signal)
  return {
    header: menuLinks(header?.items),
    footer: menuLinks(footer?.items),
    account: menuLinks(account?.items),
    // Shopify returns null for a policy that has not been written.
    policies: Object.values(shop).filter(Boolean).map(({ id, title, handle }) => ({ id, title, url: `/policies/${handle}` })),
  }
}

export async function fetchPolicy(handle, signal) {
  const { shop } = await fetchStorefront(policiesQuery, {}, signal)
  return Object.values(shop).find((policy) => policy?.handle === handle) ?? null
}

export async function fetchPage(handle, signal) {
  const { page } = await fetchStorefront(pageQuery, { handle }, signal)
  return page
}

export async function fetchCollections(signal) {
  const collections = []
  let after = null
  do {
    const { collections: page } = await fetchStorefront(collectionsQuery, { after }, signal)
    collections.push(...page.nodes)
    after = nextPageCursor(page.pageInfo, after)
  } while (after)

  // "frontpage" is Shopify's built-in home page collection, not one to browse.
  return collections
    .filter(({ handle }) => handle !== 'frontpage')
    .map(({ products, ...collection }) => ({
      ...collection,
      image: collection.image ?? products.nodes[0]?.featuredImage ?? null,
    }))
}

export async function fetchCollection(handle, signal) {
  const products = []
  let details = null
  let after = null
  do {
    const { collection } = await fetchStorefront(collectionQuery, { handle, after }, signal)
    if (!collection) return null
    const { products: page, ...rest } = collection
    details = rest
    products.push(...page.nodes)
    after = nextPageCursor(page.pageInfo, after)
  } while (after)
  return { ...details, products }
}
