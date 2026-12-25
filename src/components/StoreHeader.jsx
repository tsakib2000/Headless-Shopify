import { Search, ShoppingBag } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'
import { useCart } from '@/cart/useCart.js'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import BrandMark from './BrandMark.jsx'

const shopLinks = [
  { label: 'All tech', to: '/shop' },
  { label: 'Phones', to: '/shop?category=phones', category: 'phones' },
  { label: 'Drones', to: '/shop?category=drones', category: 'drones' },
]

const navLinkClass = (active) => cn(
  'relative rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
  active && 'bg-secondary text-foreground',
)

export default function StoreHeader() {
  const { cart, drawerNotice, openDrawer } = useCart()
  const { pathname, search } = useLocation()
  const quantity = cart?.totalQuantity ?? 0
  const category = new URLSearchParams(search).get('category')?.toLowerCase() || undefined

  return (
    <header className="sticky top-0 z-40 border-b bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="page-width grid grid-cols-[1fr_auto] items-center gap-x-4 md:min-h-16 md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="inline-flex w-fit items-center gap-2.5 py-3 md:py-0" aria-label="Circuit Harbor home">
          <BrandMark />
          <span className="font-display text-lg leading-none font-semibold tracking-[-0.04em] whitespace-nowrap">
            Circuit Harbor
          </span>
        </Link>

        <nav
          className="col-span-2 row-start-2 -mx-1 flex items-center gap-1 overflow-x-auto pb-2.5 md:col-span-1 md:col-start-2 md:row-start-1 md:mx-0 md:rounded-full md:border md:bg-card/60 md:p-1"
          aria-label="Main navigation"
        >
          {shopLinks.map((link) => {
            const active = pathname === '/shop' && link.category === category
            return (
              <Link key={link.to} to={link.to} className={navLinkClass(active)} aria-current={active ? 'page' : undefined}>
                {link.label}
              </Link>
            )
          })}
          <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)}>About</NavLink>
        </nav>

        <div className="col-start-2 row-start-1 flex items-center gap-1.5 justify-self-end md:col-start-3">
          <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Link to="/shop#catalog-search" aria-label="Search products">
              <Search />
            </Link>
          </Button>
          <Button
            variant="outline"
            className="gap-2 pr-2 pl-3.5"
            aria-label={`Cart, ${quantity} ${quantity === 1 ? 'item' : 'items'}`}
            aria-haspopup="dialog"
            aria-expanded={drawerNotice !== null}
            onClick={() => openDrawer()}
          >
            <ShoppingBag />
            <span className="hidden sm:inline">Cart</span>
            <span
              aria-hidden="true"
              className="grid min-h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums"
            >
              {quantity}
            </span>
          </Button>
        </div>
      </div>
    </header>
  )
}
