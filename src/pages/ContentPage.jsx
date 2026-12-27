import { useParams } from 'react-router'
import { useShopifyContent } from '@/content/useShopifyContent.js'
import ContactForm from '@/components/ContactForm.jsx'
import LoadError from '@/components/LoadError.jsx'
import RichText from '@/components/RichText.jsx'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchPage, fetchPolicy } from '@/lib/shopifyContent.js'
import NotFoundPage from './NotFoundPage.jsx'

function Content({ fetchContent, handle, children }) {
  const { status, content, message, retry } = useShopifyContent(fetchContent, handle)
  if (status === 'missing') return <NotFoundPage />

  return (
    <article className="page-width min-h-[60svh] py-10 sm:py-16">
      {status === 'loading' && (
        <div role="status" aria-label="Loading page">
          <Skeleton className="h-16 max-w-md" />
          <Skeleton className="mt-10 h-64 max-w-3xl" />
        </div>
      )}
      {status === 'error' && <LoadError title="Unable to load page" message={message} onRetry={retry} />}
      {status === 'ready' && (
        <>
          <h1 className="page-heading">{content.title}</h1>
          {content.body.trim() && <RichText html={content.body} className="mt-8 sm:mt-12" />}
          {children}
          {!content.body.trim() && !children && (
            <p className="mt-6 text-lg text-muted-foreground">There’s nothing on this page yet. Please check back soon.</p>
          )}
        </>
      )}
    </article>
  )
}

/** Any page from Online Store > Pages, including Contact. */
export function StorePage() {
  const { handle } = useParams()
  return (
    <Content key={handle} fetchContent={fetchPage} handle={handle}>
      {handle === 'contact' && <ContactForm className="mt-8 sm:mt-12" />}
    </Content>
  )
}

/** Any policy from Settings > Policies. */
export function PolicyPage() {
  const { handle } = useParams()
  return <Content key={handle} fetchContent={fetchPolicy} handle={handle} />
}
