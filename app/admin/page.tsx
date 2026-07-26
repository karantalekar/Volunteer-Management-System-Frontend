'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Gift,
  PlusCircle,
  UserPlus,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { logout } from '@/lib/store/slices/authSlice'
import { fetchStats, Stats } from '@/lib/store/slices/statsSlice'
import { toast } from 'sonner'

const CATEGORY_COLORS = [
  'oklch(0.56 0.18 145)',
  'oklch(0.49 0.22 264)',
  'oklch(0.68 0.2 45)',
  'oklch(0.65 0.2 320)',
  'oklch(0.58 0.18 20)',
  'oklch(0.62 0.16 210)',
]

const formatCompactNumber = (value: number) => {
  if (value >= 100000) return `${(value / 100000).toFixed(1)}L`
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
  return value.toLocaleString('en-IN')
}

const formatCompactCurrency = (amount: number) => {
  if (amount >= 100000) return `Rs. ${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `Rs. ${(amount / 1000).toFixed(1)}K`
  return `Rs. ${amount.toLocaleString('en-IN')}`
}

type RecentVolunteer = NonNullable<Stats['recentVolunteers']>[number]

const getVolunteerDate = (volunteer: RecentVolunteer) => {
  const createdAt = volunteer.createdAt
  return volunteer.joinedAt || createdAt || ''
}

export default function AdminDashboard() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { hydrated, isAuthenticated } = useAppSelector((state) => state.auth)
  const { stats, loading: statsLoading, error: statsError } = useAppSelector((state) => state.stats)

  useEffect(() => {
    if (!hydrated) return

    if (!isAuthenticated) {
      router.replace('/login')
      return
    }

    dispatch(fetchStats())
  }, [dispatch, hydrated, isAuthenticated, router])

  useEffect(() => {
    if (!statsError?.toLowerCase().includes('token')) return

    dispatch(logout())
    toast.error('Your session expired. Please sign in again.')
    router.replace('/login')
  }, [dispatch, router, statsError])

  const totalVolunteers = stats?.volunteers?.total || 0
  const activeVolunteers = stats?.volunteers?.active || 0
  const pendingVolunteers = stats?.volunteers?.pending || 0
  const totalEvents = stats?.events?.total || 0
  const upcomingEventsCount = stats?.events?.upcoming || 0
  const totalHours = stats?.totalHoursContributed || 0
  const totalDonations = stats?.donations?.total || 0
  const completedDonationCount = stats?.donations?.completed || 0
  const monthlyStats = stats?.monthlyStats || []
  const categoryData = (stats?.categoryData || []).map((entry, index) => ({
    ...entry,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }))
  const recentVolunteers = stats?.recentVolunteers || []
  const upcomingEvents = stats?.upcomingEvents || []

  const loading = statsLoading
  const errors = [statsError].filter(Boolean)

  const kpis = [
    {
      label: 'Total Volunteers',
      value: formatCompactNumber(totalVolunteers),
      detail: `${activeVolunteers} active, ${pendingVolunteers} pending`,
      icon: Users,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Upcoming Events',
      value: formatCompactNumber(upcomingEventsCount),
      detail: `${totalEvents} total events`,
      icon: Calendar,
      color: 'text-brand-green',
      bg: 'bg-brand-green/10',
    },
    {
      label: 'Hours Contributed',
      value: formatCompactNumber(totalHours),
      detail: 'Volunteer service hours',
      icon: Clock,
      color: 'text-brand-orange',
      bg: 'bg-brand-orange/10',
    },
    {
      label: 'Donations (INR)',
      value: formatCompactCurrency(totalDonations),
      detail: `${completedDonationCount} completed donations`,
      icon: Gift,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
  ]

  return (
    <DashboardShell title="Admin Dashboard">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Admin Dashboard</h2>
          <p className="text-muted-foreground text-sm mt-1">Live overview of Helping Hands Foundation operations.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/analytics">
              <BarChart3 data-icon="inline-start" />
              Analytics
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/admin/events/create">
              <PlusCircle data-icon="inline-start" />
              New Event
            </Link>
          </Button>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="mb-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="size-4" />
            Some dashboard data could not be loaded
          </div>
          <p className="mt-1">{errors.join(' ')}</p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map(({ label, value, detail, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`size-10 rounded-xl flex items-center justify-center ${bg}`}>
                <Icon className={`size-5 ${color}`} />
              </div>
              <Badge variant="secondary" className="text-[10px]">Live</Badge>
            </div>
            <p className="font-heading font-bold text-2xl text-foreground">{loading ? '...' : value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            <p className="text-[10px] text-muted-foreground mt-2">{detail}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-foreground">Volunteer Growth</h3>
            <Badge variant="secondary" className="text-xs">Last 7 months</Badge>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyStats}>
              <defs>
                <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.49 0.22 264)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="oklch(0.49 0.22 264)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid oklch(0.9 0.005 240)', fontSize: '12px' }} />
              <Area type="monotone" dataKey="volunteers" stroke="oklch(0.49 0.22 264)" strokeWidth={2} fill="url(#volGrad)" name="New volunteers" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Events by Category</h3>
          {categoryData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">
              No event categories yet
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1.5 mt-2">
                {categoryData.map(({ name, value, color }) => (
                  <div key={name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="size-2 rounded-full" style={{ backgroundColor: color }} />
                      <span className="text-muted-foreground">{name}</span>
                    </div>
                    <span className="font-medium text-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-foreground">Recent Volunteers</h3>
            <Button variant="ghost" size="sm" asChild className="text-xs">
              <Link href="/admin/volunteers">View all <ArrowRight className="size-3 ml-1" /></Link>
            </Button>
          </div>
          <div className="flex flex-col">
            {loading && <p className="py-8 text-center text-sm text-muted-foreground">Loading volunteers...</p>}
            {!loading && recentVolunteers.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">No volunteers found</p>
            )}
            {!loading &&
              recentVolunteers.map((volunteer, index) => (
                <div key={volunteer._id}>
                  <div className="flex items-center justify-between py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {(volunteer.name || volunteer.email || 'V').charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{volunteer.name || 'Unnamed Volunteer'}</p>
                        <p className="text-xs text-muted-foreground">{volunteer.city || volunteer.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {getVolunteerDate(volunteer)
                          ? new Date(getVolunteerDate(volunteer)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                          : 'New'}
                      </span>
                      {volunteer.status === 'active' ? (
                        <CheckCircle2 className="size-4 text-brand-green" />
                      ) : (
                        <AlertCircle className="size-4 text-brand-orange" />
                      )}
                    </div>
                  </div>
                  {index < recentVolunteers.length - 1 && <Separator />}
                </div>
              ))}
          </div>
          <Button variant="outline" size="sm" className="w-full mt-3 text-xs" asChild>
            <Link href="/admin/volunteers">
              <UserPlus data-icon="inline-start" />
              Manage Volunteers
            </Link>
          </Button>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-foreground">Upcoming Events</h3>
            <Button variant="ghost" size="sm" asChild className="text-xs">
              <Link href="/admin/events">View all <ArrowRight className="size-3 ml-1" /></Link>
            </Button>
          </div>
          <div className="flex flex-col gap-3">
            {loading && <p className="py-8 text-center text-sm text-muted-foreground">Loading events...</p>}
            {!loading && upcomingEvents.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">No upcoming events found</p>
            )}
            {!loading &&
              upcomingEvents.map((event) => {
                const enrolled = event.enrolled || event.enrolledVolunteers?.length || 0
                const needed = Math.max(event.volunteersNeeded || 0, 1)
                const fillPct = Math.min(100, Math.round((enrolled / needed) * 100))

                return (
                  <div key={event._id} className="p-3 rounded-xl border border-border bg-muted/30">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="text-sm font-medium text-foreground leading-snug">{event.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-[10px] shrink-0">{event.category}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${fillPct}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">{enrolled}/{event.volunteersNeeded}</span>
                    </div>
                  </div>
                )
              })}
          </div>
          <Button size="sm" className="w-full mt-3 text-xs" asChild>
            <Link href="/admin/events/create">
              <PlusCircle data-icon="inline-start" />
              Create New Event
            </Link>
          </Button>
        </div>
      </div>
    </DashboardShell>
  )
}
