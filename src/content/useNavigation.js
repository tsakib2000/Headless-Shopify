import { createContext, useContext } from 'react'

export const NavigationContext = createContext(null)

/** The menus and policies managed in Shopify admin. `navigation` is null until they load. */
export function useNavigation() {
  return useContext(NavigationContext)
}
