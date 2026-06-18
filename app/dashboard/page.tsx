'use client'

import { useEffect, useMemo } from 'react'
import Link from 'next/link'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { AlertCircle, ArrowRight, Award, Calendar, Clock, Star, TrendingUp } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { fetchCurrentUser } from '@/lib/store/slices/authSlice'
import { Event, fetchEvents } from '@/lib/store/slices/eventSlice'

const EVENT_HOURS = 4

const getEnrollmentId = (entry: NonNullable<Event['enrolledVolunteers']>[number]) => {
  if (typeof entry === 'string') return entry
  return entry?._id || entry?.id || ''
}

const isVolunteerEnrolled = (event: Event, volunteerId?: string) => {
  if (!volunteerId || !Array.isArray(event.enrolledVolunteers)) return false
  return event.enrolledVolunteers.some((entry) => getEnrollmentId(entry) === volunteerId)
}

const buildMonthlyActivity = (events: Event[]) => {
  const formatter = new Intl.DateTimeFormat('en-IN', { month: 'short' })
  const now = new Date()
  const months = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (6 - index), 1)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: formatter.format(date),
      hours: 0,
    }
  })

  events.forEach((event) => {
    if (event.status !== 'completed') return
    const eventDate = new Date(event.endDate || event.date)
    const key = `${eventDate.getFullYear()}-${eventDate.getMonth()}`
    const bucket = months.find((month) => month.key === key)
    if (bucket) bucket.hours += EVENT_HOURS
  })

  return months.map(({ month, hours }) => ({ month, hours }))
}

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const { user, isAuthenticated } = useAppSelector((s) => s.auth)
  const { events, loading, error } = useAppSelector((s) => s.events)
  const userVolunteerId = user?._id || (user as { id?: string } | null)?.id

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCurrentUser())
      dispatch(fetchEvents({}))
    }
  }, [dispatch, isAuthenticated])

  const enrolledEvents = useMemo(() => {
    return events.filter((event) => isVolunteerEnrolled(event, userVolunteerId))
  }, [events, userVolunteerId])

  const completedEvents = useMemo(() => {
    return enrolledEvents.filter((event) => event.status === 'completed')
  }, [enrolledEvents])

  const activityData = useMemo(() => buildMonthlyActivity(enrolledEvents), [enrolledEvents])

  const recentEvents = useMemo(() => {
    return [...enrolledEvents]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3)
      .map((event) => ({
        name: event.name,
        date: new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        status: event.status,
        hours: EVENT_HOURS,
      }))
  }, [enrolledEvents])

  const totalHours = Math.max(user?.hoursContributed || 0, completedEvents.length * EVENT_HOURS)
  const impactScore = totalHours * 10 + completedEvents.length * 25 + enrolledEvents.length * 10

  const stats = [
    { label: 'Hours Contributed', value: totalHours.toString(), icon: Clock, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Events Joined', value: enrolledEvents.length.toString(), icon: Calendar, color: 'text-brand-green', bg: 'bg-brand-green/10' },
    { label: 'Certificates', value: completedEvents.length.toString(), icon: Award, color: 'text-brand-orange', bg: 'bg-brand-orange/10' },
    { label: 'Impact Score', value: impactScore.toString(), icon: TrendingUp, color: 'text-violet-600', bg: 'bg-violet-50' },
  ]

  const achievements = [
    { title: 'First Timer', desc: 'Completed first event', earned: completedEvents.length >= 1 },
    { title: 'Dedicated', desc: '50+ hours contributed', earned: totalHours >= 50 },
    { title: 'Community Star', desc: '10 events completed', earned: completedEvents.length >= 10 },
    { title: 'Century Club', desc: '100+ hours contributed', earned: totalHours >= 100 },
  ]

  return (
    <DashboardShell title="Dashboard">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Welcome back, {user?.name?.split(' ')[0] || 'Volunteer'}!
        </h2>
        <p className="text-muted-foreground mt-1">Here&apos;s an overview of your volunteering journey.</p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <AlertCircle className="size-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5">
            <div className={`size-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
              <Icon className={`size-5 ${color}`} />
            </div>
            <p className="font-heading font-bold text-2xl text-foreground">{loading ? '...' : value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-foreground">Monthly Activity</h3>
            <Badge variant="secondary" className="text-xs">Last 7 months</Badge>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.49 0.22 264)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="oklch(0.49 0.22 264)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid oklch(0.9 0.005 240)', fontSize: '12px' }} />
              <Area type="monotone" dataKey="hours" stroke="oklch(0.49 0.22 264)" strokeWidth={2} fill="url(#hoursGrad)" name="Hours" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-foreground">Recent Events</h3>
            <Button variant="ghost" size="sm" asChild className="text-xs">
              <Link href="/dashboard/events">View all <ArrowRight className="size-3 ml-1" /></Link>
            </Button>
          </div>
          <div className="flex flex-col gap-3">
            {loading && <p className="text-sm text-muted-foreground py-6 text-center">Loading events...</p>}
            {!loading && recentEvents.length === 0 && (
              <div className="py-6 text-center">
                <p className="text-sm font-medium text-foreground">No events joined yet</p>
                <p className="text-xs text-muted-foreground mt-1">Enrolled events will appear here.</p>
              </div>
            )}
            {!loading &&
              recentEvents.map((event) => (
                <div key={`${event.name}-${event.date}`} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground leading-snug">{event.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{event.date} - {event.hours}h</p>
                  </div>
                  <Badge variant={event.status === 'upcoming' ? 'secondary' : 'outline'} className="text-xs shrink-0 capitalize">
                    {event.status}
                  </Badge>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">Achievements</h3>
          <Button variant="ghost" size="sm" asChild className="text-xs">
            <Link href="/dashboard/certificates">View Certificates <ArrowRight className="size-3 ml-1" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {achievements.map(({ title, desc, earned }) => (
            <div key={title} className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-center ${earned ? 'border-brand-orange/30 bg-brand-orange/5' : 'border-border bg-muted/30 opacity-60'}`}>
              <div className={`size-10 rounded-full flex items-center justify-center ${earned ? 'bg-brand-orange/20' : 'bg-muted'}`}>
                <Star className={`size-5 ${earned ? 'text-brand-orange fill-current' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">{title}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{desc}</p>
              </div>
              {!earned && <span className="text-[10px] text-muted-foreground">Locked</span>}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  )
}
