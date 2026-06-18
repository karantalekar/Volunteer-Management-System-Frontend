import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react'

const events = [
  {
    id: '1',
    title: 'Tree Plantation Drive 2025',
    category: 'Environment',
    location: 'Central Park, Delhi',
    date: 'July 15, 2025',
    volunteers: 50,
    enrolled: 32,
    status: 'upcoming',
    color: 'bg-emerald-500',
  },
  {
    id: '2',
    title: 'Free Medical Camp',
    category: 'Health',
    location: 'Yamuna Vihar, Delhi',
    date: 'July 20, 2025',
    volunteers: 30,
    enrolled: 18,
    status: 'upcoming',
    color: 'bg-brand-blue',
  },
  {
    id: '3',
    title: 'Digital Literacy Workshop',
    category: 'Education',
    location: 'Noida Sector 15',
    date: 'August 5, 2025',
    volunteers: 20,
    enrolled: 9,
    status: 'upcoming',
    color: 'bg-brand-orange',
  },
]

const categoryColors: Record<string, string> = {
  Environment: 'bg-emerald-100 text-emerald-700',
  Health: 'bg-blue-100 text-blue-700',
  Education: 'bg-orange-100 text-orange-700',
}

export function EventsPreview() {
  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-12">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-1">Upcoming Events</p>
            <h2 className="font-heading text-3xl font-bold text-foreground">Get Involved Today</h2>
          </div>
          <Button variant="outline" asChild>
            <Link href="/events">
              View All Events
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div key={event.id} className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow">
              <div className={`h-2 ${event.color}`} />
              <div className="p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-heading font-semibold text-foreground leading-snug">{event.title}</h3>
                  <Badge className={`shrink-0 text-xs ${categoryColors[event.category] || 'bg-muted text-muted-foreground'}`} variant="secondary">
                    {event.category}
                  </Badge>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="size-4 shrink-0" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="size-4 shrink-0" />
                    <span className="truncate">{event.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="size-4 shrink-0" />
                    <span>{event.enrolled} / {event.volunteers} enrolled</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${(event.enrolled / event.volunteers) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {event.volunteers - event.enrolled} spots remaining
                  </p>
                </div>

                <Button size="sm" className="w-full" asChild>
                  <Link href={`/events/${event.id}`}>Enroll Now</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
