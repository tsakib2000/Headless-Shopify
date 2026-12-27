import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { resolveStoreLink } from '@/lib/storeLinks.js'
import { cn } from '@/lib/utils'

/** Shows HTML written by the merchant in Shopify admin. Only pass content from the store itself. */
export default function RichText({ html, className }) {
  const navigate = useNavigate()

  const content = useMemo(() => {
    const { body } = new DOMParser().parseFromString(html, 'text/html')
    for (const element of body.querySelectorAll('script, style')) element.remove()
    for (const link of body.querySelectorAll('a[href]')) {
      const target = resolveStoreLink(link.getAttribute('href'))
      if (!target) continue
      link.setAttribute('href', target.to ?? target.href)
      if (target.to) link.dataset.internal = ''
    }
    return body.innerHTML
  }, [html])

  function followInternalLink(event) {
    const link = event.target.closest('a[data-internal]')
    if (!link || link.target === '_blank' || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(link.getAttribute('href'))
  }

  return <div className={cn('rich-text', className)} onClick={followInternalLink} dangerouslySetInnerHTML={{ __html: content }} />
}
