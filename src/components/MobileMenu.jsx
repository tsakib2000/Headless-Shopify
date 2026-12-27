import { ChevronDown, Menu, UserRound } from 'lucide-react'
import { Collapsible } from 'radix-ui'
import { useState } from 'react'
import { Link } from 'react-router'
import { loginUrl, useAccount } from '@/account/useAccount.js'
import StoreLink from '@/components/StoreLink.jsx'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useIsCurrentPage } from '@/content/useIsCurrentPage.js'
import { useNavigation } from '@/content/useNavigation.js'
import { resolveStoreLink } from '@/lib/storeLinks.js'
import { cn } from '@/lib/utils'

const rowClass = 'flex min-h-14 w-full items-center justify-between py-3 text-left font-display text-2xl font-semibold tracking-[-0.03em] transition-colors hover:text-primary'
const childClass = 'flex min-h-11 items-center text-lg text-muted-foreground transition-colors hover:text-foreground'

function MenuGroup({ item, isCurrent, onNavigate }) {
  const links = item.children.flatMap((child) => [child, ...child.children])
  const linkProps = (url) => ({
    url,
    onClick: onNavigate,
    className: cn(childClass, isCurrent(url) && 'text-primary'),
    'aria-current': isCurrent(url) ? 'page' : undefined,
  })

  return (
    <Collapsible.Root defaultOpen={links.some(({ url }) => isCurrent(url))}>
      <Collapsible.Trigger className={cn(rowClass, 'group cursor-pointer')}>
        {item.title}
        <ChevronDown className="size-5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
      </Collapsible.Trigger>
      <Collapsible.Content>
        <ul className="pb-4 pl-4">
          {links.map(({ id, title, url }) => <li key={id}><StoreLink {...linkProps(url)}>{title}</StoreLink></li>)}
          {resolveStoreLink(item.url) && <li><StoreLink {...linkProps(item.url)}>View all</StoreLink></li>}
        </ul>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

/** The "Main menu" from Shopify admin, behind a hamburger button on small screens. */
export default function MobileMenu() {
  const navigation = useNavigation()
  const { signedIn } = useAccount()
  const isCurrent = useIsCurrentPage()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="text-foreground hover:bg-white/12! lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 border-l bg-ink sm:max-w-sm [&>button:last-child]:top-3 [&>button:last-child]:right-3 [&>button:last-child]:grid [&>button:last-child]:size-10 [&>button:last-child]:place-items-center [&>button:last-child]:rounded-full [&>button:last-child_svg]:size-5">
        <div className="flex h-16 shrink-0 items-center px-6">
          <SheetTitle className="text-sm font-medium text-muted-foreground">Menu</SheetTitle>
          <SheetDescription className="sr-only">Links to the store’s pages and collections</SheetDescription>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6" aria-label="Main navigation">
          <ul className="divide-y divide-white/8">
            {navigation?.header.map((item) => (
              <li key={item.id}>
                {item.children.length ? (
                  <MenuGroup item={item} isCurrent={isCurrent} onNavigate={close} />
                ) : (
                  <StoreLink
                    url={item.url}
                    onClick={close}
                    className={cn(rowClass, isCurrent(item.url) && 'text-primary')}
                    aria-current={isCurrent(item.url) ? 'page' : undefined}
                  >
                    {item.title}
                  </StoreLink>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="shrink-0 border-t border-white/8 p-6">
          <Button asChild variant="outline" size="lg" className="w-full">
            {signedIn
              ? <Link to="/account" onClick={close}><UserRound /> Your account</Link>
              : <a href={loginUrl}><UserRound /> Log in</a>}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
