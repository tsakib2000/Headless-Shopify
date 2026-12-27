import { useEffect, useState } from 'react'

/**
 * Loads one piece of store content by handle. Give the component a `key` of the same
 * handle, so moving to another one starts from the loading state.
 */
export function useShopifyContent(fetchContent, handle) {
  const [result, setResult] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [handle])

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const content = await fetchContent(handle, controller.signal)
        if (!controller.signal.aborted) setResult(content ? { status: 'ready', content } : { status: 'missing' })
      } catch (error) {
        if (!controller.signal.aborted) setResult({ status: 'error', message: error.message })
      }
    }

    load()
    return () => controller.abort()
  }, [fetchContent, handle, attempt])

  function retry() {
    setResult({ status: 'loading' })
    setAttempt((value) => value + 1)
  }

  return { ...result, retry }
}
