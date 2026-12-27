import AccountProvider from './account/AccountProvider.jsx'
import CartProvider from './cart/CartProvider.jsx'
import NavigationProvider from './content/NavigationProvider.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import Footer from './components/Footer.jsx'
import StoreHeader from './components/StoreHeader.jsx'
import AppRoutes from './routes/AppRoutes.jsx'

export default function App() {
  return (
    <AccountProvider>
      <CartProvider>
        <a className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground" href="#main-content">
          Skip to content
        </a>
        <NavigationProvider>
          <StoreHeader />

          <main id="main-content" tabIndex={-1} className="focus:outline-none">
            <AppRoutes />
          </main>
          <CartDrawer />

          <Footer />
        </NavigationProvider>
      </CartProvider>
    </AccountProvider>
  )
}
