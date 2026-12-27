import { ChevronDown } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useIsCurrentPage } from '@/content/useIsCurrentPage.js'
import { useNavigation } from '@/content/useNavigation.js'
import StoreLink from '@/components/StoreLink.jsx'
import { Skeleton } from '@/components/ui/skeleton'
import { resolveStoreLink } from '@/lib/storeLinks.js'
import { cn } from '@/lib/utils'

const linkClass = (active) => cn(
  'relative inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap text-foreground/80 transition-colors hover:text-foreground',
  active && 'bg-white/12 text-foreground',
)

const itemClass = 'block cursor-pointer rounded-lg px-3 py-2 text-sm outline-none data-highlighted:bg-accent'

function Submenu({ item, isCurrent }) {
  const active = item.children.some((child) => [child, ...child.children].some(({ url }) => isCurrent(url)))
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className={cn(linkClass(active), 'group cursor-pointer')}>
        {item.title}
        <ChevronDown className="size-3.5 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" sideOffset={12} className="z-50 min-w-52 rounded-2xl border bg-popover p-2 text-popover-foreground shadow-xl">
          {item.children.flatMap((child) => [
            <DropdownMenu.Item key={child.id} asChild>
              <StoreLink url={child.url} className={itemClass}>{child.title}</StoreLink>
            </DropdownMenu.Item>,
            ...child.children.map((grandchild) => (
              <DropdownMenu.Item key={grandchild.id} asChild>
                <StoreLink url={grandchild.url} className={cn(itemClass, 'pl-6 text-muted-foreground')}>{grandchild.title}</StoreLink>
              </DropdownMenu.Item>
            )),
          ])}
          {/* The parent opens the submenu, so its own page is listed here. */}
          {resolveStoreLink(item.url) && (
            <DropdownMenu.Item asChild><StoreLink url={item.url} className={itemClass}>View all</StoreLink></DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/** The menu named "Main menu" in Shopify admin. */
export default function HeaderMenu() {
  const navigation = useNavigation()
  const isCurrent = useIsCurrentPage()

  if (!navigation) return <Skeleton className="h-9 w-56 rounded-full bg-white/10" />

  return navigation.header.map((item) => {
    if (item.children.length) return <Submenu key={item.id} item={item} isCurrent={isCurrent} />
    const active = isCurrent(item.url)
    return (
      <StoreLink key={item.id} url={item.url} className={linkClass(active)} aria-current={active ? 'page' : undefined}>
        {item.title}
      </StoreLink>
    )
  })
}
