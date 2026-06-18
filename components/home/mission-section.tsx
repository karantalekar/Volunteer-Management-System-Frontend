import { BookOpen, GraduationCap, Sparkles, Stethoscope, TreePine, Users2 } from "lucide-react"

const pillars = [
  { icon: GraduationCap, title: "Education Drive", desc: "Free tuition, study materials, mentoring, and digital learning support for children.", color: "text-primary bg-primary/10" },
  { icon: Stethoscope, title: "Health Camps", desc: "Medical checkups, wellness awareness, medicine distribution, and follow-up referrals.", color: "text-brand-green bg-brand-green/10" },
  { icon: TreePine, title: "Tree Plantation", desc: "Community-led green drives, cleanup events, and climate awareness activities.", color: "text-emerald-600 bg-emerald-50" },
  { icon: Users2, title: "Women Empowerment", desc: "Skill development, self-defense training, legal awareness, and livelihood support.", color: "text-brand-orange bg-brand-orange/10" },
  { icon: BookOpen, title: "Digital Literacy", desc: "Computer basics, internet safety, and practical technology skills for youth.", color: "text-violet-600 bg-violet-50" },
  { icon: Sparkles, title: "Youth Development", desc: "Leadership workshops, sports events, and mentorship programs for young changemakers.", color: "text-rose-600 bg-rose-50" },
]

export function MissionSection() {
  return (
    <section className="py-14 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Our Mission</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-balance">
            Building a Better India, Together
          </h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            We run practical programs across education, health, environment, and social empowerment, driven by trained volunteers and local partners.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pillars.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="group bg-card border border-border rounded-xl p-5 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md transition-all duration-300">
              <div className={`size-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 ${color}`}>
                <Icon className="size-6" />
              </div>
              <h3 className="font-heading font-semibold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
