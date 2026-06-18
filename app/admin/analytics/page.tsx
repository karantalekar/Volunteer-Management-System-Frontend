'use client'

import { useEffect, useMemo } from 'react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Users, Calendar, Clock, TrendingUp, IndianRupee, AlertCircle, Loader2 } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { fetchDonations } from '@/lib/store/slices/donationSlice'
import { Event, fetchEvents } from '@/lib/store/slices/eventSlice'
import { fetchVolunteers, Volunteer } from '@/lib/store/slices/volunteerSlice'

const EVENT_HOURS = 4
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const COLORS = ['oklch(0.49 0.22 264)', 'oklch(0.56 0.18 145)', 'oklch(0.68 0.2 45)', 'oklch(0.65 0.2 320)', 'oklch(0.57 0.21 15)', 'oklch(0.55 0.16 205)']

const getDate = (value?: string) => {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const getCreatedAt = (item: { createdAt?: string; joinedAt?: string; date?: string }) =>
  getDate(item.createdAt || item.joinedAt || item.date)

const getEnrollmentId = (entry: NonNullable<Event['enrolledVolunteers']>[number]) => {
  if (typeof entry === 'string') return entry
  return entry?._id || entry?.id || ''
}

const getRecentMonths = () => {
  const now = new Date()
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 6 + index, 1)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: MONTHS[date.getMonth()],
      volunteers: 0,
      events: 0,
      hours: 0,
      donations: 0,
    }
  })
}

const formatMoney = (value: number) =>
  value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  })

const percentChange = (current: number, previous: number) => {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}

export default function AnalyticsPage() {
  const dispatch = useAppDispatch()
  const { volunteers, loading: volunteersLoading, error: volunteersError } = useAppSelector((state) => state.volunteers)
  const { events, loading: eventsLoading, error: eventsError } = useAppSelector((state) => state.events)
  const { donations, loading: donationsLoading, error: donationsError } = useAppSelector((state) => state.donations)
  const loading = volunteersLoading || eventsLoading || donationsLoading
  const error = volunteersError || eventsError || donationsError

  useEffect(() => {
    dispatch(fetchVolunteers({ page: 1, limit: 1000 }))
    dispatch(fetchEvents({}))
    dispatch(fetchDonations({ page: 1, limit: 1000 }))
  }, [dispatch])

  const analytics = useMemo(() => {
    const safeVolunteers = Array.isArray(volunteers) ? volunteers : []
    const safeEvents = Array.isArray(events) ? events : []
    const safeDonations = Array.isArray(donations) ? donations : []
    const completedDonations = safeDonations.filter((donation) => donation.status === 'completed')
    const completedEvents = safeEvents.filter((event) => event.status === 'completed')

    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const previousMonthDate = new Date(currentYear, currentMonth - 1, 1)

    const isCurrentMonth = (date: Date | null) => !!date && date.getMonth() === currentMonth && date.getFullYear() === currentYear
    const isPreviousMonth = (date: Date | null) => !!date && date.getMonth() === previousMonthDate.getMonth() && date.getFullYear() === previousMonthDate.getFullYear()

    const monthlyData = getRecentMonths()
    const monthlyMap = new Map(monthlyData.map((month) => [month.key, month]))

    safeVolunteers.forEach((volunteer) => {
      const date = getCreatedAt(volunteer as Volunteer & { createdAt?: string })
      if (!date) return
      const month = monthlyMap.get(`${date.getFullYear()}-${date.getMonth()}`)
      if (month) month.volunteers += 1
    })

    safeEvents.forEach((event) => {
      const date = getCreatedAt(event)
      const month = date ? monthlyMap.get(`${date.getFullYear()}-${date.getMonth()}`) : null
      if (!month) return
      month.events += 1
      if (event.status === 'completed') {
        month.hours += (event.enrolledVolunteers?.length || 0) * EVENT_HOURS
      }
    })

    completedDonations.forEach((donation) => {
      const date = getCreatedAt(donation)
      const month = date ? monthlyMap.get(`${date.getFullYear()}-${date.getMonth()}`) : null
      if (month) month.donations += donation.amount
    })

    const totalHours = Math.max(
      safeVolunteers.reduce((sum, volunteer) => sum + (volunteer.hoursContributed || 0), 0),
      completedEvents.reduce((sum, event) => sum + (event.enrolledVolunteers?.length || 0) * EVENT_HOURS, 0),
    )
    const totalDonations = completedDonations.reduce((sum, donation) => sum + donation.amount, 0)

    const currentVolunteers = safeVolunteers.filter((volunteer) => isCurrentMonth(getCreatedAt(volunteer as Volunteer & { createdAt?: string }))).length
    const previousVolunteers = safeVolunteers.filter((volunteer) => isPreviousMonth(getCreatedAt(volunteer as Volunteer & { createdAt?: string }))).length
    const currentEvents = safeEvents.filter((event) => isCurrentMonth(getCreatedAt(event))).length
    const previousEvents = safeEvents.filter((event) => isPreviousMonth(getCreatedAt(event))).length
    const currentDonations = completedDonations
      .filter((donation) => isCurrentMonth(getCreatedAt(donation)))
      .reduce((sum, donation) => sum + donation.amount, 0)
    const previousDonations = completedDonations
      .filter((donation) => isPreviousMonth(getCreatedAt(donation)))
      .reduce((sum, donation) => sum + donation.amount, 0)

    const categoryTotals = new Map<string, { name: string; events: number; hours: number; volunteers: Set<string>; color: string }>()
    safeEvents.forEach((event) => {
      const current = categoryTotals.get(event.category) || {
        name: event.category,
        events: 0,
        hours: 0,
        volunteers: new Set<string>(),
        color: COLORS[categoryTotals.size % COLORS.length],
      }

      current.events += 1
      if (event.status === 'completed') current.hours += (event.enrolledVolunteers?.length || 0) * EVENT_HOURS
      event.enrolledVolunteers?.forEach((entry) => {
        const id = getEnrollmentId(entry)
        if (id) current.volunteers.add(id)
      })
      categoryTotals.set(event.category, current)
    })

    const categoryData = Array.from(categoryTotals.values()).map((item) => ({
      name: item.name,
      events: item.events,
      hours: item.hours,
      volunteers: item.volunteers.size,
      color: item.color,
    }))

    const cityCounts = new Map<string, number>()
    safeVolunteers.forEach((volunteer) => {
      const city = volunteer.city?.trim() || 'Unknown'
      cityCounts.set(city, (cityCounts.get(city) || 0) + 1)
    })
    const cityData = Array.from(cityCounts.entries())
      .map(([city, count]) => ({ city, volunteers: count }))
      .sort((a, b) => b.volunteers - a.volunteers)
      .slice(0, 8)

    const skillCounts = new Map<string, number>()
    safeVolunteers.forEach((volunteer) => {
      volunteer.skills?.forEach((skill) => skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1))
    })
    const skillData = Array.from(skillCounts.entries())
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)

    const statusData = [
      { label: 'Active', value: safeVolunteers.filter((volunteer) => volunteer.status === 'active').length },
      { label: 'Pending', value: safeVolunteers.filter((volunteer) => volunteer.status === 'pending').length },
      { label: 'Inactive', value: safeVolunteers.filter((volunteer) => volunteer.status === 'inactive').length },
    ]
    const activeRate = safeVolunteers.length ? Math.round((statusData[0].value / safeVolunteers.length) * 100) : 0

    return {
      monthlyData,
      categoryData,
      cityData,
      skillData,
      statusData,
      activeRate,
      kpis: [
        { label: 'Total Volunteers', current: safeVolunteers.length, change: percentChange(currentVolunteers, previousVolunteers), icon: Users },
        { label: 'Total Events', current: safeEvents.length, change: percentChange(currentEvents, previousEvents), icon: Calendar },
        { label: 'Hours Contributed', current: totalHours, change: 0, icon: Clock },
        { label: 'Donations', current: totalDonations, change: percentChange(currentDonations, previousDonations), icon: IndianRupee, money: true },
      ],
    }
  }, [donations, events, volunteers])

  return (
    <DashboardShell title="Analytics">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Analytics</h2>
          <p className="text-muted-foreground text-sm mt-1">Live insights from volunteers, events, contribution hours, and donations.</p>
        </div>
        <Badge variant="secondary" className="text-xs">{loading ? 'Refreshing...' : 'Live data'}</Badge>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="size-4" />
            Some analytics data could not be loaded
          </div>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {loading && analytics.kpis.every((kpi) => kpi.current === 0) ? (
        <div className="text-center py-16 text-muted-foreground">
          <Loader2 className="size-8 mx-auto mb-3 animate-spin" />
          <p className="font-medium">Loading analytics...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {analytics.kpis.map(({ label, current, change, icon: Icon, money }) => {
              const isPositive = change >= 0
              return (
                <div key={label} className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <Icon className="size-5 text-muted-foreground" />
                    <span className={`text-xs font-medium ${isPositive ? 'text-brand-green' : 'text-destructive'}`}>
                      {isPositive ? '+' : ''}{change.toFixed(1)}%
                    </span>
                  </div>
                  <p className="font-heading font-bold text-2xl text-foreground">
                    {money ? formatMoney(current) : current.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">change vs previous month</p>
                </div>
              )
            })}
          </div>

          <Tabs defaultValue="volunteers">
            <TabsList className="mb-6">
              <TabsTrigger value="volunteers">Volunteers</TabsTrigger>
              <TabsTrigger value="events">Events</TabsTrigger>
              <TabsTrigger value="hours">Hours</TabsTrigger>
              <TabsTrigger value="donations">Donations</TabsTrigger>
              <TabsTrigger value="geography">Geography</TabsTrigger>
            </TabsList>

            <TabsContent value="volunteers" className="flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Monthly Volunteer Signups</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={analytics.monthlyData}>
                      <defs>
                        <linearGradient id="volGradLive" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="oklch(0.49 0.22 264)" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="oklch(0.49 0.22 264)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid oklch(0.9 0.005 240)', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="volunteers" stroke="oklch(0.49 0.22 264)" strokeWidth={2} fill="url(#volGradLive)" name="Signups" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Volunteer Status</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={analytics.statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value" nameKey="label">
                        {analytics.statusData.map((_, index) => <Cell key={index} fill={COLORS[index]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <p className="text-xs text-muted-foreground mt-2">Active volunteer rate: <span className="font-medium text-foreground">{analytics.activeRate}%</span></p>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="font-heading font-semibold text-foreground mb-4">Top Skills</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={analytics.skillData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="skill" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={120} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="oklch(0.49 0.22 264)" radius={[0, 4, 4, 0]} name="Volunteers" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="events" className="flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Monthly Events</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={analytics.monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="events" fill="oklch(0.56 0.18 145)" radius={[4, 4, 0, 0]} name="Events" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Events by Category</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={analytics.categoryData.map((item) => ({ ...item, value: item.events }))} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value" nameKey="name">
                        {analytics.categoryData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="hours" className="flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Monthly Hours</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={analytics.monthlyData}>
                      <defs>
                        <linearGradient id="hoursGradLive" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="oklch(0.68 0.2 45)" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="oklch(0.68 0.2 45)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="hours" stroke="oklch(0.68 0.2 45)" strokeWidth={2} fill="url(#hoursGradLive)" name="Hours" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Hours by Event Category</h3>
                  <div className="flex flex-col gap-3 mt-2">
                    {analytics.categoryData.map(({ name, hours, color }) => {
                      const total = analytics.categoryData.reduce((sum, item) => sum + item.hours, 0)
                      const pct = total ? Math.round((hours / total) * 100) : 0
                      return (
                        <div key={name}>
                          <div className="flex items-center justify-between mb-1 text-xs">
                            <span className="text-muted-foreground">{name}</span>
                            <span className="font-medium text-foreground">{hours.toLocaleString()}h ({pct}%)</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="donations" className="flex flex-col gap-6">
              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="font-heading font-semibold text-foreground mb-4">Monthly Donations</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={analytics.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(value) => formatMoney(Number(value || 0))} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="donations" fill="oklch(0.57 0.21 15)" radius={[4, 4, 0, 0]} name="Donations" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            <TabsContent value="geography" className="flex flex-col gap-6">
              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="font-heading font-semibold text-foreground mb-4">Volunteers by City</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={analytics.cityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" vertical={false} />
                    <XAxis dataKey="city" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="volunteers" fill="oklch(0.49 0.22 264)" radius={[4, 4, 0, 0]} name="Volunteers" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {analytics.cityData.map(({ city, volunteers: count }) => (
                  <div key={city} className="bg-card border border-border rounded-xl p-4 text-center">
                    <p className="font-heading font-bold text-xl text-foreground">{count.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{city}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </>
      )}
    </DashboardShell>
  )
}
