'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppSelector } from '@/lib/store/hooks'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { hydrated, isAuthenticated, token, user } = useAppSelector((state) => state.auth)
  const canAccess = isAuthenticated && Boolean(token) && Boolean(user)

  useEffect(() => {
    if (hydrated && !canAccess) {
      router.replace('/login')
    }
  }, [hydrated, canAccess, router])

  if (!hydrated || !canAccess) {
    return (
      <main className="flex min-h-screen items-center justify-center" role="status">
        <p className="text-sm text-muted-foreground">
          {hydrated ? 'Redirecting to login...' : 'Checking your session...'}
        </p>
      </main>
    )
  }

  return children
}
