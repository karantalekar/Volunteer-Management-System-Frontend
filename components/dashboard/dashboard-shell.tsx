'use client'

import { useState } from 'react'
import { Sidebar } from './sidebar'
import { Menu, Bell, Search, Check, X, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import {
  fetchNotifications,
  markNotificationRead,
  respondToInvitation,
} from '@/lib/store/slices/notificationSlice'
import { toast } from 'sonner'
import { useEffect } from 'react'

interface DashboardShellProps {
  children: React.ReactNode
  title?: string
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const dispatch = useAppDispatch()
  const { user, isAuthenticated } = useAppSelector((s) => s.auth)
  const { items, unread, loading, responding } = useAppSelector((s) => s.notifications)
  const displayUser = mounted ? user : null
  const isVolunteer = mounted && displayUser?.role !== 'admin'

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isAuthenticated && isVolunteer) {
      dispatch(fetchNotifications())
    }
  }, [dispatch, isAuthenticated, isVolunteer])

  const handleResponse = async (id: string, response: 'accepted' | 'rejected') => {
    try {
      await dispatch(respondToInvitation({ id, response })).unwrap()
      toast.success(response === 'accepted' ? 'Invitation accepted' : 'Invitation rejected')
    } catch (error) {
      toast.error((error as string) || 'Unable to respond to invitation')
    }
  }

  const handleMarkRead = async (id: string) => {
    try {
      await dispatch(markNotificationRead(id)).unwrap()
    } catch (error) {
      toast.error((error as string) || 'Unable to mark notification as read')
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full z-10">
            <Sidebar mobile onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-4 px-4 sm:px-6 h-16 border-b border-border bg-card shrink-0">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-muted text-muted-foreground"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="size-5" />
          </button>

          {title && (
            <h1 className="font-heading font-bold text-foreground text-lg hidden sm:block">{title}</h1>
          )}

          <div className="relative hidden md:flex flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-9 h-9 bg-muted/50" />
          </div>

          <div className="ml-auto flex items-center gap-2">
            {isVolunteer && (
              <DropdownMenu onOpenChange={(open) => open && dispatch(fetchNotifications())}>
                <DropdownMenuTrigger className="relative p-2 rounded-lg hover:bg-muted text-muted-foreground outline-none">
                  <Bell className="size-5" />
                  {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-96 p-0">
                  <div className="px-4 py-3 border-b border-border">
                    <p className="font-heading font-semibold text-sm text-foreground">Notifications</p>
                    <p className="text-xs text-muted-foreground">Event invitations and updates</p>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {loading && (
                      <div className="p-6 text-center text-sm text-muted-foreground">
                        <Loader2 className="size-5 mx-auto mb-2 animate-spin" />
                        Loading notifications...
                      </div>
                    )}
                    {!loading && items.length === 0 && (
                      <div className="p-6 text-center text-sm text-muted-foreground">
                        No notifications yet
                      </div>
                    )}
                    {!loading && items.map((notification) => (
                      <div
                        key={notification._id}
                        className={`p-4 border-b border-border last:border-0 ${notification.read ? 'bg-background' : 'bg-primary/5'}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">{notification.title}</p>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{notification.message}</p>
                            {notification.event && (
                              <p className="text-xs text-muted-foreground mt-2">
                                {notification.event.location} · {new Date(notification.event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </p>
                            )}
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize ${
                            notification.status === 'accepted'
                              ? 'bg-brand-green/10 text-brand-green'
                              : notification.status === 'rejected'
                                ? 'bg-destructive/10 text-destructive'
                                : notification.status === 'info'
                                  ? 'bg-primary/10 text-primary'
                                  : 'bg-brand-orange/10 text-brand-orange'
                          }`}>
                            {notification.status === 'info' ? 'Update' : notification.status}
                          </span>
                        </div>
                        {notification.type === 'event_invitation' && notification.status === 'pending' && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              className="h-8 text-xs"
                              disabled={responding}
                              onClick={() => handleResponse(notification._id, 'accepted')}
                            >
                              <Check data-icon="inline-start" />
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs"
                              disabled={responding}
                              onClick={() => handleResponse(notification._id, 'rejected')}
                            >
                              <X data-icon="inline-start" />
                              Reject
                            </Button>
                          </div>
                        )}
                        {notification.type !== 'event_invitation' && !notification.read && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs mt-3"
                            onClick={() => handleMarkRead(notification._id)}
                          >
                            Mark as read
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
