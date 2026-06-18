'use client'

import { useEffect, useMemo } from 'react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Clock, TrendingUp, Calendar, Target, Award, AlertCircle } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { Event, fetchEvents } from '@/lib/store/slices/eventSlice'

const EVENT_HOURS = 4
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CATEGORY_COLORS: Record<string, string> = {
  Environment: 'bg-brand-green',
  Healthcare: 'bg-primary',
  Education: 'bg-brand-orange',
  Social: 'bg-violet-500',
  Fundraising: 'bg-rose-500',
}

const getEnrollmentId = (entry: NonNullable<Event['enrolledVolunteers']>[number]) => {
  if (typeof entry === 'string') return entry
  return entry?._id || entry?.id || ''
}

const isVolunteerEnrolled = (event: Event, volunteerId?: string) => {
  if (!volunteerId || !Array.isArray(event.enrolledVolunteers)) return false
  return event.enrolledVolunteers.some((entry) => getEnrollmentId(entry) === volunteerId)
}

const getRecentMonths = () => {
  const now = new Date()
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 6 + index, 1)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: MONTH_LABELS[date.getMonth()],
      year: date.getFullYear(),
      hours: 0,
      events: 0,
    }
  })
}

const getMilestones = (totalHours: number) => [
  { label: '25 Hours', target: 25, desc: 'Beginner Volunteer', done: totalHours >= 25 },
  { label: '50 Hours', target: 50, desc: 'Dedicated Volunteer', done: totalHours >= 50 },
  { label: '100 Hours', target: 100, desc: 'Impact Maker', done: totalHours >= 100 },
  { label: '200 Hours', target: 200, desc: 'Champion', done: totalHours >= 200 },
]

export default function ContributionsPage() {
  const dispatch = useAppDispatch()
  const { events, loading, error } = useAppSelector((state) => state.events)
  const { user, isAuthenticated } = useAppSelector((state) => state.auth)
  const userVolunteerId = user?._id || (user as { id?: string } | null)?.id

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchEvents({}))
    }
  }, [dispatch, isAuthenticated])

  const completedEvents = useMemo(
    () => events.filter((event) => event.status === 'completed' && isVolunteerEnrolled(event, userVolunteerId)),
    [events, userVolunteerId],
  )

  const totalEvents = completedEvents.length
  const eventDerivedHours = totalEvents * EVENT_HOURS
  const totalHours = Math.max(user?.hoursContributed || 0, eventDerivedHours)
  const avgHours = totalEvents ? (totalHours / totalEvents).toFixed(1) : '0'

  const monthlyData = useMemo(() => {
    const months = getRecentMonths()
    const byKey = new Map(months.map((month) => [month.key, month]))

    completedEvents.forEach((event) => {
      const date = new Date(event.date)
      const key = `${date.getFullYear()}-${date.getMonth()}`
      const bucket = byKey.get(key)
      if (!bucket) return

      bucket.events += 1
      bucket.hours += EVENT_HOURS
    })

    return months
  }, [completedEvents])

  const currentMonth = monthlyData[monthlyData.length - 1]
  const categoryBreakdown = useMemo(() => {
    const totals = new Map<string, { category: string; hours: number; events: number; color: string }>()

    completedEvents.forEach((event) => {
      const current = totals.get(event.category) || {
        category: event.category,
        hours: 0,
        events: 0,
        color: CATEGORY_COLORS[event.category] || 'bg-muted-foreground',
      }

      current.hours += EVENT_HOURS
      current.events += 1
      totals.set(event.category, current)
    })

    return Array.from(totals.values()).sort((a, b) => b.hours - a.hours)
  }, [completedEvents])

  const recentActivity = [...completedEvents]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  const milestones = getMilestones(totalHours)
  const nextMilestone = milestones.find((milestone) => !milestone.done)
  const progressToNext = nextMilestone ? Math.min(100, Math.round((totalHours / nextMilestone.target) * 100)) : 100

  if (!isAuthenticated) {
    return (
      <DashboardShell title="Contributions">
        <div className="text-center py-16 text-muted-foreground">
          <AlertCircle className="size-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Please log in to view contributions</p>
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title="Contributions">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold text-foreground">My Contributions</h2>
        <p className="text-muted-foreground text-sm mt-1">Track your completed event hours and impact over time.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Hours', value: loading ? '...' : totalHours, unit: 'hrs', icon: Clock, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Completed Events', value: loading ? '...' : totalEvents, unit: 'events', icon: Calendar, color: 'text-brand-green', bg: 'bg-brand-green/10' },
          { label: 'This Month', value: loading ? '...' : currentMonth.hours, unit: 'hrs', icon: TrendingUp, color: 'text-brand-orange', bg: 'bg-brand-orange/10' },
          { label: 'Avg / Event', value: loading ? '...' : avgHours, unit: 'hrs', icon: Target, color: 'text-violet-600', bg: 'bg-violet-50' },
        ].map(({ label, value, unit, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5">
            <div className={`size-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
              <Icon className={`size-5 ${color}`} />
            </div>
            <div className="flex items-baseline gap-1">
              <p className="font-heading font-bold text-2xl text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{unit}</p>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Monthly Hours</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: '1px solid oklch(0.9 0.005 240)', fontSize: '12px' }}
                cursor={{ fill: 'oklch(0.95 0.005 240)' }}
              />
              <Bar dataKey="hours" fill="oklch(0.49 0.22 264)" radius={[4, 4, 0, 0]} name="Hours" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">By Category</h3>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-muted-foreground">Completed event categories will appear here.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {categoryBreakdown.map(({ category, hours, events: eventCount, color }) => {
                const pct = totalHours ? Math.round((hours / totalHours) * 100) : 0
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className={`size-2.5 rounded-full ${color}`} />
                        <span className="text-sm font-medium text-foreground">{category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-semibold text-foreground">{hours}h</span>
                        <span className="text-xs text-muted-foreground ml-1.5">{eventCount} events</span>
                      </div>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="size-5 text-brand-orange" />
            <h3 className="font-heading font-semibold text-foreground">Hour Milestones</h3>
          </div>
          <div className="flex flex-col gap-4">
            {milestones.map(({ label, target, desc, done }) => (
              <div key={label} className={`p-3 rounded-xl border ${done ? 'border-brand-orange/30 bg-brand-orange/5' : 'border-border bg-muted/30'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  {done ? (
                    <Badge className="bg-brand-orange/10 text-brand-orange border-brand-orange/30 text-xs">Achieved</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">{Math.min(totalHours, target)}/{target}h</span>
                  )}
                </div>
                {!done && <Progress value={(Math.min(totalHours, target) / target) * 100} className="h-1.5" />}
              </div>
            ))}
          </div>
          {nextMilestone && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-1.5">
                Next milestone: <span className="font-semibold text-foreground">{nextMilestone.label}</span>
              </p>
              <Progress value={progressToNext} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">{Math.max(nextMilestone.target - totalHours, 0)} hours to go</p>
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Recent Activity</h3>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground">Completed events you joined will appear here.</p>
          ) : (
            <div className="flex flex-col">
              {recentActivity.map((activity, i) => (
                <div key={activity._id}>
                  <div className="flex items-start justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-foreground leading-snug">{activity.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {new Date(activity.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="text-xs text-muted-foreground">-</span>
                        <span className="text-xs text-brand-green font-medium">{EVENT_HOURS}h</span>
                        <span className="text-xs text-muted-foreground">-</span>
                        <span className="text-xs text-muted-foreground">{activity.category}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-brand-green/30 text-brand-green bg-brand-green/5 text-xs shrink-0">
                      verified
                    </Badge>
                  </div>
                  {i < recentActivity.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
