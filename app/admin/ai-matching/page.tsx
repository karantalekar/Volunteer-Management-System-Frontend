'use client'

import { useEffect, useState } from 'react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import {
  Sparkles, Loader2, Users, MapPin, Brain, CheckCircle2, ChevronRight,
  Calendar, Clock, Star, Target
} from 'lucide-react'
import { toast } from 'sonner'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { fetchEvents } from '@/lib/store/slices/eventSlice'
import { matchVolunteersToEvent, VolunteerMatch } from '@/lib/store/slices/aiSlice'
import { sendInvitation } from '@/lib/store/slices/notificationSlice'

export default function AIMatchingPage() {
  const dispatch = useAppDispatch()
  const { events } = useAppSelector((s) => s.events)
  const [selectedEvent, setSelectedEvent] = useState('')
  const [matching, setMatching] = useState(false)
  const [matches, setMatches] = useState<VolunteerMatch[]>([])
  const [notified, setNotified] = useState<Set<string>>(new Set())

  useEffect(() => {
    dispatch(fetchEvents({}))
  }, [dispatch])

  const runMatching = async () => {
    if (!selectedEvent) {
      toast.error('Please select an event first')
      return
    }

    const event = events.find((item) => item._id === selectedEvent)
    if (!event) {
      toast.error('Selected event was not found')
      return
    }

    setMatching(true)
    setMatches([])
    setNotified(new Set())

    try {
      const results = await dispatch(matchVolunteersToEvent({
        title: event.name,
        category: event.category,
        location: event.location,
        volunteersNeeded: event.volunteersNeeded,
      })).unwrap()
      setMatches(results || [])
      toast.success(`Found ${(results || []).length} matched volunteers!`)
    } catch (error) {
      toast.error((error as string) || 'Failed to match volunteers')
    } finally {
      setMatching(false)
    }
  }

  const notifyVolunteer = async (id: string, name: string) => {
    if (!selectedEvent) return

    try {
      await dispatch(sendInvitation({ volunteerId: id, eventId: selectedEvent })).unwrap()
      setNotified(prev => new Set(prev).add(id))
      toast.success(`Invitation sent to ${name}`)
    } catch (error) {
      toast.error((error as string) || `Failed to invite ${name}`)
    }
  }

  const notifyAll = async () => {
    if (!selectedEvent || matches.length === 0) return

    const sentIds = new Set(notified)

    for (const match of matches) {
      try {
        await dispatch(sendInvitation({
          volunteerId: match.volunteerId,
          eventId: selectedEvent,
        })).unwrap()
        sentIds.add(match.volunteerId)
      } catch (error) {
        toast.error((error as string) || `Failed to invite ${match.name}`)
      }
    }

    setNotified(sentIds)
    toast.success(`Invitations sent to ${sentIds.size} volunteer(s)!`)
  }

  const selectedEventData = events.find(e => e._id === selectedEvent)

  return (
    <DashboardShell title="AI Volunteer Matching">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <h2 className="font-heading text-2xl font-bold text-foreground">AI Volunteer Matching</h2>
          <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">AI Powered</Badge>
        </div>
        <p className="text-muted-foreground text-sm">Automatically match the best-fit volunteers to your events using AI.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="flex flex-col gap-4">
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-heading font-semibold text-foreground mb-4">Configure Matching</h3>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">Select Event</label>
                <Select value={selectedEvent} onValueChange={(value) => value && setSelectedEvent(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an event" />
                  </SelectTrigger>
                  <SelectContent>
                    {events.map(e => (
                      <SelectItem key={e._id} value={e._id}>{e.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedEventData && (
                <div className="p-3 rounded-xl bg-muted/50 border border-border flex flex-col gap-2">
                  <p className="text-xs font-semibold text-foreground">{selectedEventData.name}</p>
                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="size-3.5" />{new Date(selectedEventData.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span className="flex items-center gap-1"><MapPin className="size-3.5" />{selectedEventData.location}</span>
                    <span className="flex items-center gap-1"><Users className="size-3.5" />{selectedEventData.volunteersNeeded} volunteers needed</span>
                  </div>
                </div>
              )}

              <Button
                onClick={runMatching}
                disabled={matching || !selectedEvent}
                className="w-full"
              >
                {matching ? (
                  <><Loader2 data-icon="inline-start" className="animate-spin" />Analyzing...</>
                ) : (
                  <><Sparkles data-icon="inline-start" />Run AI Matching</>
                )}
              </Button>
            </div>
          </div>

          <div className="bg-card border border-primary/10 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="size-5 text-primary" />
              <p className="text-sm font-semibold text-foreground">How it Works</p>
            </div>
            <div className="flex flex-col gap-2.5">
              {[
                { step: '1', label: 'Skill matching', desc: 'Skills vs event needs' },
                { step: '2', label: 'Location scoring', desc: 'City and travel fit' },
                { step: '3', label: 'Experience weight', desc: 'Contribution history' },
                { step: '4', label: 'AI reasoning', desc: 'Short reason for each match' },
              ].map(({ step, label, desc }) => (
                <div key={step} className="flex items-start gap-3">
                  <div className="size-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0 mt-0.5">{step}</div>
                  <div>
                    <p className="text-xs font-medium text-foreground">{label}</p>
                    <p className="text-[10px] text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {matching && (
            <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center gap-4 text-center">
              <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Brain className="size-8 text-primary animate-pulse" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground">AI is analyzing volunteers...</p>
                <p className="text-sm text-muted-foreground mt-1">Scoring skills, location, and experience</p>
              </div>
              <Progress value={66} className="w-48 h-1.5" />
            </div>
          )}

          {!matching && matches.length === 0 && (
            <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center gap-4 text-center">
              <div className="size-16 rounded-full bg-muted flex items-center justify-center">
                <Target className="size-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-heading font-semibold text-foreground">Ready to match</p>
                <p className="text-sm text-muted-foreground mt-1">Select an event and click <strong>Run AI Matching</strong> to find best-fit volunteers.</p>
              </div>
            </div>
          )}

          {!matching && matches.length > 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-brand-green" />
                  <p className="font-heading font-semibold text-foreground">
                    {matches.length} volunteers matched
                  </p>
                </div>
                <Button size="sm" onClick={notifyAll} variant="outline">
                  <Users data-icon="inline-start" />
                  Notify All
                </Button>
              </div>

              <div className="flex flex-col gap-3">
                {matches.map((volunteer, i) => {
                  const reasons = volunteer.reason
                    ? volunteer.reason.split('.').map((reason) => reason.trim()).filter(Boolean)
                    : []
                  const isNotified = notified.has(volunteer.volunteerId)
                  return (
                    <div key={volunteer.volunteerId} className={`bg-card border rounded-xl p-5 transition-colors ${i === 0 ? 'border-primary/30 bg-primary/[0.02]' : 'border-border'}`}>
                      <div className="flex items-start gap-4">
                        <div className="relative shrink-0">
                          <Avatar className="size-10">
                            {volunteer.avatar && <AvatarImage src={volunteer.avatar} alt={volunteer.name} />}
                            <AvatarFallback className="bg-primary/10 text-primary font-bold">
                              {volunteer.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          {i === 0 && (
                            <div className="absolute -top-1 -right-1 size-4 rounded-full bg-brand-orange flex items-center justify-center">
                              <Star className="size-2.5 fill-current text-white" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <div>
                              <p className="font-medium text-foreground text-sm">{volunteer.name}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                <span className="flex items-center gap-1"><MapPin className="size-3" />{volunteer.city || 'N/A'}</span>
                                <span className="flex items-center gap-1"><Clock className="size-3" />{volunteer.hoursContributed || 0}h contributed</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <div className="text-right">
                                <p className="font-heading font-bold text-lg text-foreground">{volunteer.matchPercentage}%</p>
                                <p className="text-[10px] text-muted-foreground">match</p>
                              </div>
                            </div>
                          </div>

                          <div className="mb-2">
                            <Progress value={volunteer.matchPercentage} className="h-1.5" />
                          </div>

                          <div className="flex flex-wrap gap-1 mb-2">
                            {volunteer.skills.map(s => (
                              <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">{s}</span>
                            ))}
                          </div>

                          <div className="flex flex-col gap-0.5 mb-3">
                            {(reasons.length ? reasons : [volunteer.reason]).slice(0, 2).map(reason => (
                              <p key={reason} className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <ChevronRight className="size-3 text-brand-green" />
                                {reason}
                              </p>
                            ))}
                          </div>

                          <Button
                            size="sm"
                            variant={isNotified ? 'outline' : 'default'}
                            className={`text-xs ${isNotified ? 'border-brand-green/30 text-brand-green' : ''}`}
                            disabled={isNotified}
                            onClick={() => notifyVolunteer(volunteer.volunteerId, volunteer.name)}
                          >
                            {isNotified ? (
                              <><CheckCircle2 data-icon="inline-start" />Invited</>
                            ) : (
                              'Send Invitation'
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
