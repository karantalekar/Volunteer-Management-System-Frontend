'use client'

import { useEffect } from 'react'
import { Provider } from 'react-redux'
import { store } from '@/lib/store'
import {
  fetchCurrentUser,
  finishAuthHydration,
  getStoredAuth,
  hydrateAuth,
  logout,
} from '@/lib/store/slices/authSlice'

function AuthHydrator({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const storedAuth = getStoredAuth()
    if (storedAuth) {
      store.dispatch(hydrateAuth(storedAuth))
      store.dispatch(fetchCurrentUser()).unwrap().catch(() => {
        store.dispatch(logout())
      }).finally(() => {
        store.dispatch(finishAuthHydration())
      })
      return
    }

    store.dispatch(finishAuthHydration())
  }, [])

  return children
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthHydrator>{children}</AuthHydrator>
    </Provider>
  )
}
