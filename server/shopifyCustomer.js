const userAgent = 'circuit-harbor-storefront'

const accountQuery = `
  query AccountOverview {
    customer {
      firstName
      emailAddress { emailAddress }
      orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
        nodes {
          id
          name
          processedAt
          financialStatus
          fulfillmentStatus
          statusPageUrl
          totalPrice { amount currencyCode }
          lineItems(first: 3) { nodes { id title quantity } }
        }
      }
    }
  }
`

/** The customer has to sign in again: the session is expired, revoked or invalid. */
export class SignInRequiredError extends Error {}

function decodeClaims(idToken) {
  try {
    return JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString('utf8'))
  } catch {
    return {}
  }
}

export function createShopifyCustomerClient({ domain, clientId, clientSecret }) {
  const shopUrl = `https://${domain}`
  let discovery

  async function readJson(url) {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': userAgent },
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error('Shopify customer accounts could not be reached.')
    return response.json()
  }

  // The endpoints are stable for a shop, so they are looked up once per server process.
  function endpoints() {
    discovery ??= Promise.all([
      readJson(`${shopUrl}/.well-known/openid-configuration`),
      readJson(`${shopUrl}/.well-known/customer-account-api`),
    ]).then(([openid, api]) => ({ ...openid, graphqlApi: api.graphql_api })).catch((error) => {
      discovery = undefined
      throw error
    })
    return discovery
  }

  async function requestTokens(params) {
    const { token_endpoint: tokenEndpoint } = await endpoints()
    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': userAgent,
      },
      body: new URLSearchParams({ client_id: clientId, ...params }),
      signal: AbortSignal.timeout(15000),
    })
    // 400 means the code or refresh token is no longer usable. Anything else is a setup or network fault.
    if (response.status === 400) throw new SignInRequiredError('Shopify rejected the sign-in.')
    if (!response.ok) throw new Error(`Shopify token request failed with status ${response.status}.`)

    const tokens = await response.json()
    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      idToken: tokens.id_token,
      expiresAt: Date.now() + tokens.expires_in * 1000,
    }
  }

  async function authorizeUrl({ redirectUri, state, nonce }) {
    const url = new URL((await endpoints()).authorization_endpoint)
    url.search = new URLSearchParams({
      scope: 'openid email customer-account-api:full',
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      state,
      nonce,
    })
    return url.href
  }

  async function exchangeCode({ code, redirectUri, nonce }) {
    const tokens = await requestTokens({ grant_type: 'authorization_code', code, redirect_uri: redirectUri })
    if (decodeClaims(tokens.idToken ?? '').nonce !== nonce) {
      throw new SignInRequiredError('The sign-in response did not match this request.')
    }
    return tokens
  }

  function refresh(refreshToken) {
    return requestTokens({ grant_type: 'refresh_token', refresh_token: refreshToken })
  }

  async function logoutUrl({ idToken, returnTo }) {
    const url = new URL((await endpoints()).end_session_endpoint)
    url.search = new URLSearchParams({ id_token_hint: idToken, post_logout_redirect_uri: returnTo })
    return url.href
  }

  async function readAccount(accessToken) {
    const { graphqlApi } = await endpoints()
    const response = await fetch(graphqlApi, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: accessToken,
        'Content-Type': 'application/json',
        'User-Agent': userAgent,
      },
      body: JSON.stringify({ query: accountQuery }),
      signal: AbortSignal.timeout(15000),
    })
    if (response.status === 401) throw new SignInRequiredError('The customer session expired.')
    if (!response.ok) throw new Error('Shopify could not load the customer account.')

    const { data, errors } = await response.json()
    if (errors?.length || !data?.customer) throw new Error('Shopify could not load the customer account.')

    const { customer } = data
    return {
      firstName: customer.firstName,
      email: customer.emailAddress?.emailAddress ?? null,
      orders: customer.orders.nodes.map(({ lineItems, ...order }) => ({ ...order, items: lineItems.nodes })),
    }
  }

  return { authorizeUrl, exchangeCode, refresh, logoutUrl, readAccount }
}
