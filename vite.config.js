import path from 'node:path'
import express from 'express'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { accountConfig, createAccountRouter } from './server/accountRouter.js'
import { createCartRouter } from './server/cartRouter.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_SHOPIFY_', 'SHOPIFY_CUSTOMER_', 'SITE_URL'])
  const storeApi = express()
  storeApi.disable('x-powered-by')
  storeApi.use('/api/cart', createCartRouter({
    domain: env.VITE_SHOPIFY_STORE_DOMAIN,
    token: env.VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN,
  }))

  const account = accountConfig(env)
  storeApi.use('/api/account', createAccountRouter(account))

  return {
    // Lets an HTTPS tunnel reach the dev server, which Shopify login needs.
    server: { allowedHosts: account.siteUrl ? [new URL(account.siteUrl).hostname] : [] },
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, 'src') },
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'storefront-api',
        configureServer(server) {
          server.middlewares.use(storeApi)
        },
        configurePreviewServer(server) {
          server.middlewares.use(storeApi)
        },
      },
    ],
  }
})
