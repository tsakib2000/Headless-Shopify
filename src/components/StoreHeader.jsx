import { Search, ShoppingBag, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { loginUrl, useAccount } from '@/account/useAccount.js'
import { useCart } from '@/cart/useCart.js'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import BrandMark from './BrandMark.jsx'
import HeaderMenu from './HeaderMenu.jsx'

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return scrolled
}

export default function StoreHeader() {
  const { cart, drawerNotice, openDrawer } = useCart()
  const scrolled = useScrolled()
  const { signedIn } = useAccount()
  const quantity = cart?.totalQuantity ?? 0

  return (
    <header
      className={cn(
        'sticky top-0 z-40 h-(--header-height) border-b transition-[background-color,border-color,backdrop-filter] duration-300',
        scrolled ? 'bg-ink/88 backdrop-blur-xl' : 'border-transparent bg-transparent',
      )}
    >
      <div className="page-width grid grid-cols-[1fr_auto] items-center gap-x-4 md:h-full md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="inline-flex w-fit items-center gap-2.5 py-3 md:py-0" aria-label="Circuit Harbor home">
          <BrandMark />
          <span className="font-display text-lg leading-none font-semibold tracking-[-0.04em] whitespace-nowrap">
            Circuit Harbor
          </span>
        </Link>

        <nav
          className="col-span-2 row-start-2 -mx-1 flex items-center gap-1 overflow-x-auto pb-2.5 md:col-span-1 md:col-start-2 md:row-start-1 md:mx-0 md:rounded-full md:border md:border-white/12 md:bg-white/5 md:p-1"
          aria-label="Main navigation"
        >
          <HeaderMenu />
        </nav>

        <div className="col-start-2 row-start-1 flex items-center gap-1.5 justify-self-end md:col-start-3">
          <Button asChild variant="ghost" size="icon" className="text-foreground/80 hover:bg-white/12! hover:text-foreground">
            <Link to="/shop#catalog-search" aria-label="Search products">
              <Search />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="px-2.5! text-foreground/80 hover:bg-white/12! hover:text-foreground sm:px-3!">
            {signedIn ? (
              <Link to="/account" aria-label="Your account"><UserRound /><span className="hidden sm:inline">Account</span></Link>
            ) : (
              <a href={loginUrl} aria-label="Log in"><UserRound /><span className="hidden sm:inline">Log in</span></a>
            )}
          </Button>
          <Button
            variant="outline"
            className="gap-2 border-white/12! bg-white/5! pr-2 pl-3.5 hover:bg-white/12!"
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
