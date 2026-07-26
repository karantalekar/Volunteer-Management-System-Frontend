import { Star } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const stories = [
  {
    name: 'Priya Sharma',
    role: 'Education Volunteer, Delhi',
    hours: 240,
    quote: 'Volunteering with Helping Hands transformed my perspective. Teaching kids who were hungry for knowledge gave me more purpose than my corporate job ever could.',
    initials: 'PS',
    color: 'bg-primary',
  },
  {
    name: 'Rahul Verma',
    role: 'Health Camp Coordinator, Mumbai',
    hours: 180,
    quote: 'The AI matching system connected me to exactly the right events for my medical background. I have now helped over 500 families in underserved communities.',
    initials: 'RV',
    color: 'bg-brand-green',
  },
  {
    name: 'Anjali Gupta',
    role: 'Women Empowerment Lead, Pune',
    hours: 310,
    quote: 'Helping Hands gave me a platform to channelize my passion for women&apos;s rights into real action. The platform makes coordination effortless.',
    initials: 'AG',
    color: 'bg-brand-orange',
  },
]

export function VolunteerStories() {
  return (
    <section className="py-14 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[0.78fr_1.22fr] gap-8 items-center">
          <div className="relative min-h-[360px] overflow-hidden rounded-2xl border border-border">
            <img
              src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80"
              alt="Volunteers and children smiling together"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="text-sm font-semibold uppercase tracking-wider text-white/75">Volunteer stories</p>
              <h2 className="font-heading text-3xl font-bold">Real people, real hours, real impact</h2>
            </div>
          </div>
          <div>
            <div className="mb-7">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Volunteer Stories</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-balance">
            Voices of Impact
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Real stories from volunteers who chose to make a difference.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-4">
          {stories.map((story) => (
            <div key={story.name} className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
              {/* Stars */}
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-brand-orange text-brand-orange" />
                ))}
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                &ldquo;{story.quote}&rdquo;
              </p>

              <div className="flex items-center gap-3 pt-2 border-t border-border">
                <Avatar className="size-10">
                  <AvatarFallback className={`text-sm font-semibold text-white ${story.color}`}>
                    {story.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-foreground">{story.name}</p>
                  <p className="text-xs text-muted-foreground">{story.role}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-sm font-bold text-primary">{story.hours}h</p>
                  <p className="text-xs text-muted-foreground">contributed</p>
                </div>
              </div>
            </div>
          ))}
        </div>
          </div>
        </div>
      </div>
    </section>
  )
}
