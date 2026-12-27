import { randomBytes, timingSafeEqual } from 'node:crypto'
import express from 'express'
import { createSealer, readCookie } from './cookies.js'
import { SignInRequiredError, createShopifyCustomerClient } from './shopifyCustomer.js'

const sessionMaxAge = 30 * 24 * 60 * 60 * 1000
const signInMaxAge = 15 * 60 * 1000
const refreshMargin = 60 * 1000

// Tokens are split over cookies because browsers drop any single cookie above 4 KB.
const sessionParts = ['access', 'refresh', 'id']
const cookieName = (part, secure) => `${secure ? '__Host-' : ''}outpost-account-${part}`

export function hasAccountSession(cookieHeader, secure) {
  return Boolean(readCookie(cookieHeader, cookieName('refresh', secure)))
}

export function accountConfig(env) {
  return {
    domain: env.VITE_SHOPIFY_STORE_DOMAIN?.trim().toLowerCase(),
    clientId: env.SHOPIFY_CUSTOMER_CLIENT_ID?.trim(),
    clientSecret: env.SHOPIFY_CUSTOMER_CLIENT_SECRET?.trim(),
    // Netlify sets URL to the site's main address.
    siteUrl: (env.SITE_URL || env.URL)?.trim().replace(/\/+$/, ''),
  }
}

function matches(received, expected) {
  if (typeof received !== 'string' || !expected) return false
  const a = Buffer.from(received)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function createAccountRouter(config, { secure = false } = {}) {
  const router = express.Router()
  const configured = Boolean(config.domain && config.clientId && config.clientSecret)
  const shopify = configured ? createShopifyCustomerClient(config) : null
  const sealer = configured ? createSealer(config.clientSecret) : null
  const cookieOptions = { httpOnly: true, secure, sameSite: 'lax', path: '/' }

  const siteUrl = (request) => config.siteUrl || `${secure ? 'https' : 'http'}://${request.headers.host}`
  const redirectUri = (request) => `${siteUrl(request)}/api/account/callback`
  const openCookie = (request, part) => sealer?.open(readCookie(request.headers.cookie, cookieName(part, secure))) ?? null

  function setCookie(response, part, value, maxAge) {
    response.cookie(cookieName(part, secure), sealer.seal(value), { ...cookieOptions, maxAge })
  }

  function saveSession(response, { accessToken, expiresAt, refreshToken, idToken }) {
    setCookie(response, 'access', { accessToken, expiresAt }, sessionMaxAge)
    if (refreshToken) setCookie(response, 'refresh', refreshToken, sessionMaxAge)
    if (idToken) setCookie(response, 'id', idToken, sessionMaxAge)
  }

  function clearSession(response) {
    for (const part of sessionParts) response.clearCookie(cookieName(part, secure), cookieOptions)
  }

  router.use((_request, response, next) => {
    response.set('Cache-Control', 'no-store')
    next()
  })

  // Cheap check for the header. It reads cookies only and never calls Shopify.
  router.get('/', (request, response) => {
    response.json({ signedIn: Boolean(openCookie(request, 'refresh')) })
  })

  router.get('/login', async (request, response) => {
    if (!config.domain) return response.redirect('/account?error=login')
    // Without API credentials, Shopify's own account page still lets customers sign in and see orders.
    if (!configured) return response.redirect(`https://${config.domain}/account`)

    const state = randomBytes(24).toString('base64url')
    const nonce = randomBytes(24).toString('base64url')
    try {
      const url = await shopify.authorizeUrl({ redirectUri: redirectUri(request), state, nonce })
      setCookie(response, 'signin', { state, nonce }, signInMaxAge)
      return response.redirect(url)
    } catch {
      return response.redirect('/account?error=login')
    }
  })

  router.get('/callback', async (request, response) => {
    const pending = openCookie(request, 'signin')
    response.clearCookie(cookieName('signin', secure), cookieOptions)

    const { code, state } = request.query
    if (!configured || typeof code !== 'string' || !matches(state, pending?.state)) {
      return response.redirect('/account?error=login')
    }

    try {
      const tokens = await shopify.exchangeCode({ code, redirectUri: redirectUri(request), nonce: pending.nonce })
      saveSession(response, tokens)
      return response.redirect('/account')
    } catch (error) {
      console.error('Customer sign-in failed:', error.message)
      return response.redirect('/account?error=login')
    }
  })

  router.get('/customer', async (request, response) => {
    const refreshToken = openCookie(request, 'refresh')
    if (!refreshToken) return response.status(401).json({ error: 'Log in to see your account.' })

    try {
      let access = openCookie(request, 'access')
      if (!access || access.expiresAt - refreshMargin < Date.now()) {
        access = await shopify.refresh(refreshToken)
        saveSession(response, access)
      }
      return response.json({ customer: await shopify.readAccount(access.accessToken) })
    } catch (error) {
      if (!(error instanceof SignInRequiredError)) throw error
      clearSession(response)
      return response.status(401).json({ error: 'Your session ended. Log in again.' })
    }
  })

  router.post('/logout', async (request, response) => {
    const idToken = openCookie(request, 'id')
    clearSession(response)
    try {
      // Also ends the session on Shopify, otherwise the next login would skip the sign-in screen.
      const url = idToken ? await shopify.logoutUrl({ idToken, returnTo: siteUrl(request) }) : '/'
      return response.json({ url })
    } catch {
      return response.json({ url: '/' })
    }
  })

  router.use((error, _request, response, next) => {
    if (response.headersSent) return next(error)
    console.error('Account request failed:', error.message)
    return response.status(502).json({ error: 'Could not load your account. Please try again.' })
  })

  return router
}
