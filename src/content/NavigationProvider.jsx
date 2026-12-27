import { useEffect, useState } from 'react'
import { fetchNavigation } from '@/lib/shopifyContent.js'
import { NavigationContext } from './useNavigation.js'

// Keeps the store reachable if Shopify cannot return the menus.
const fallback = { header: [{ id: 'shop', title: 'Shop', url: '/shop', children: [] }], footer: [], account: [], policies: [] }

export default function NavigationProvider({ children }) {
  const [navigation, setNavigation] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchNavigation(controller.signal)
      .catch(() => fallback)
      .then((result) => {
        if (!controller.signal.aborted) setNavigation(result)
      })
    return () => controller.abort()
  }, [])

  return <NavigationContext.Provider value={navigation}>{children}</NavigationContext.Provider>
}
