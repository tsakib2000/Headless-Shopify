import { useCallback, useEffect, useMemo, useState } from 'react'
import { AccountContext } from './useAccount.js'

/** Knows whether someone is signed in. The account page loads the customer itself. */
export default function AccountProvider({ children }) {
  const [signedIn, setSignedIn] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch('/api/account', { signal: controller.signal })
        const data = await response.json()
        if (!controller.signal.aborted) setSignedIn(data.signedIn === true)
      } catch {
        if (!controller.signal.aborted) setSignedIn(false)
      }
    }

    load()
    return () => controller.abort()
  }, [])

  const endSession = useCallback(() => setSignedIn(false), [])
  const value = useMemo(() => ({ signedIn, endSession }), [signedIn, endSession])

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}
