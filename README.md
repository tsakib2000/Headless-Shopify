# Headless Shopify Frontend

A headless storefront built with React, Vite, React Router, and Tailwind CSS. The `/shop` page lists products published to your Headless storefront through the Storefront GraphQL API.

## Connect Shopify

1. Install the **Headless** sales channel in Shopify Admin and create a storefront. Open the storefront's Storefront API permissions and enable **Read product listings** (`unauthenticated_read_product_listings`). Copy the **public** Storefront API access token.
2. In **Products**, set the products you want to show to **Active** and make them available on the **Headless** sales channel.
3. Copy `.env.example` to `.env.local` and fill in the store's `.myshopify.com` hostname and the public token.

Vite exposes `VITE_*` variables in the browser bundle. Enter only the public Storefront API token here. Keep private Storefront and Admin API credentials server-side.

For the cart, grant **Read checkouts** (`unauthenticated_read_checkouts`) and **Write checkouts** (`unauthenticated_write_checkouts`) in the storefront's Storefront API permissions. Shoppers can add their selected variant on a product page and manage quantities or remove items at `/cart`.

## Customer login

Customers sign in on Shopify's own page with a one-time code, then return to `/account` to see their orders. Until the two credentials below are set, **Log in** opens the account page Shopify hosts for the store instead.

1. In Shopify Admin, open **Sales channels → Headless → your storefront → Manage API access → Customer Account API** and choose the **Confidential** client type.
2. Under **Application setup**, register the callback URL `https://your-site/api/account/callback` and the logout URL `https://your-site`.
3. Set `SHOPIFY_CUSTOMER_CLIENT_ID` and `SHOPIFY_CUSTOMER_CLIENT_SECRET` on the server (on Netlify, with the **Functions** scope). Never give them a `VITE_` prefix. Off Netlify, also set `SITE_URL` to the site's public HTTPS address.

Shopify does not accept `localhost` or `http` addresses here. To test login locally, run an HTTPS tunnel to the dev server, set `SITE_URL` to the tunnel address, and register that address too. Changing the client secret signs everyone out.

## Newsletter

The footer form subscribes the address to email marketing in Shopify, where it appears under **Customers**. The public token needs **Write customers** (`unauthenticated_write_customers`). The mutation, `customerEmailMarketingSubscribe`, is only available on Shopify's `unstable` API version so far, so check it after Shopify API releases.

## Run the storefront

```sh
npm install
npm run dev
```

Restart Vite after editing `.env.local`, then open `/shop`. The catalog shows product images, prices, and availability. Search and filters apply to the full catalog. The Circuit Harbor homepage shortcuts match the Shopify **Product type** values `Phones`, `Drones`, `Audio`, and `Desk Tech` from `technology-products.csv`, ignoring case.

Run `npm run lint` to check the code. For production, run `npm run build` and serve the app with `npm start` on a Node.js host behind HTTPS. The server serves the built frontend, routes direct links to React, and handles the same-origin `/api/cart` endpoint. It keeps the full Shopify cart ID in an HttpOnly cookie. Set the same Shopify environment variables at build time and on the running server.

## Deploy the storefront to Netlify

For a Git-connected deploy, add `VITE_SHOPIFY_STORE_DOMAIN` and `VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN` in **Project configuration → Environment variables**. Apply both values to the production deploy context and include the **Builds** and **Functions** scopes if scopes are available. The public Storefront API token is the value intended for this browser build.

Trigger a new production deploy after saving the variables. Vite embeds them during `npm run build`. The `netlify.toml` configuration publishes `dist`, and Vite copies `public/_redirects` into the build so direct links such as `/shop` and `/products/<handle>` reach React Router.

The deploy also bundles the cart function. Requests to `/api/cart` go to that function before the React route rewrite. It uses the same Shopify cart router and secure HttpOnly cookie as the Node.js server. For a manual deploy, use the Netlify CLI to deploy the build and functions together.

## Content managed in Shopify admin

These load from Shopify on each visit, so edits show after a page refresh with no redeploy:

- Header: the menu with handle `main-menu` (Content > Menus).
- Footer: the menus with handles `footer` and `customer-account-main-menu`, plus every written policy (Settings > Policies). Renaming a menu is fine; changing its handle is not.
- `/collections` and `/collections/<handle>`: collections published to this storefront's sales channel.
- `/pages/<handle>`, including `/pages/contact`: Online Store > Pages.
- The contact form is stored by Netlify Forms: enable form detection under Forms in Netlify, then redeploy. Add an email notification there to receive messages.
- `/policies/<handle>`: Settings > Policies.

`shopify-theme/snippets/headless-redirect.liquid` sends Shopify theme pages to this site. When it changes, copy it to the live theme after this site is deployed.
