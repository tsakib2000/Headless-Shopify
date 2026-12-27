import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { useNavigation } from '@/content/useNavigation.js'
import { Separator } from '@/components/ui/separator'
import BrandMark from './BrandMark.jsx'
import NewsletterForm from './NewsletterForm.jsx'
import StoreLink from './StoreLink.jsx'

const wordmark = 'Circuit Harbor'
const year = new Date().getFullYear()

export default function Footer() {
  const navigation = useNavigation()
  // Managed in Shopify admin: Content > Menus and Settings > Policies.
  const columns = [
    { title: 'Explore', links: navigation?.footer },
    { title: 'Policies', links: navigation?.policies },
    { title: 'Account', links: navigation?.account },
  ].filter(({ links }) => links?.length)
  const wordmarkRef = useRef(null)
  const inView = useInView(wordmarkRef, { once: true, margin: '0px 0px -10% 0px' })

  return (
    <footer className="border-t bg-ink">
      <div className="page-width pt-14 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Stay in the loop</h2>
            <p className="mt-3 max-w-[40ch] text-muted-foreground">New drops and restocks, straight to your inbox.</p>
            <NewsletterForm />
          </div>

          <nav className="grid grid-cols-2 gap-8 sm:grid-cols-3" aria-label="Footer">
            {columns.map(({ title, links }) => (
              <div key={title}>
                <h3 className="eyebrow">{title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {links.map(({ id, title: label, url }) => (
                    <li key={id}>
                      <StoreLink url={url} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{label}</StoreLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <p
          ref={wordmarkRef}
          aria-hidden="true"
          className="mt-16 flex overflow-hidden font-display text-[clamp(3rem,12.5vw,12rem)] leading-[0.85] font-semibold tracking-[-0.07em] whitespace-pre text-foreground/90 select-none sm:mt-24"
        >
          {[...wordmark].map((char, index) => (
            <motion.span
              key={index}
              initial={{ y: '100%' }}
              animate={inView ? { y: 0 } : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 110, damping: 16, delay: index * 0.035 }}
              className={index >= 8 ? 'text-primary' : undefined}
            >
              {char}
            </motion.span>
          ))}
        </p>

        <Separator />
        <div className="flex flex-col-reverse gap-3 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {year} Circuit Harbor. All rights reserved.</span>
          <span className="inline-flex items-center gap-2"><BrandMark className="size-5 rounded-[0.35rem] before:size-2 before:border-[1.5px] after:size-1" /> Powered by Shopify</span>
        </div>
      </div>
    </footer>
  )
}
