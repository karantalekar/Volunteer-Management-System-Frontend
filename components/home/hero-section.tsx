"use client"

import Link from "next/link"
import { ArrowRight, Calendar, Heart, Star, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const floatingStats = [
  { icon: Users, value: "5,000+", label: "Volunteers", color: "bg-primary text-primary-foreground" },
  { icon: Calendar, value: "200+", label: "Events Done", color: "bg-brand-green text-white" },
  { icon: Heart, value: "Rs 50L+", label: "Raised", color: "bg-brand-orange text-white" },
]

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-brand-green/10 py-14 md:py-18 lg:py-20">
      <video
        className="absolute inset-0 h-full w-full object-cover opacity-30 saturate-125"
        autoPlay
        muted
        loop
        playsInline
        poster="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1600&q=80"
        aria-hidden="true"
      >
        <source
          src="https://videos.pexels.com/video-files/853889/853889-hd_1920_1080_25fps.mp4"
          type="video/mp4"
        />
      </video>
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/88 to-background/45" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_oklch,var(--primary),transparent_72%),transparent_34%),radial-gradient(circle_at_86%_18%,color-mix(in_oklch,var(--brand-green),transparent_76%),transparent_30%),linear-gradient(135deg,transparent_0%,color-mix(in_oklch,var(--brand-orange),transparent_90%)_100%)]" />
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-left-4 duration-700">
            <Badge variant="secondary" className="w-fit gap-1.5 px-3 py-1">
              <Star className="size-3 fill-current text-brand-orange" />
              <span className="text-xs font-medium">Volunteer action across India</span>
            </Badge>

            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-balance">
              Giving <span className="text-primary">Wings</span> to Every{" "}
              <span className="text-brand-green">Dream</span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
              Join Helping Hands Foundation to teach, plant, mentor, organize health camps, and support communities through real events with visible impact.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-xl">
              {["Find nearby events", "Track your service hours", "Earn certificates"].map((item) => (
                <div key={item} className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground">
                  {item}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild className="bg-primary hover:bg-primary/90">
                <Link href="/register-volunteer">
                  Join as Volunteer
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/donate">
                  <Heart data-icon="inline-start" className="text-brand-orange" />
                  Donate Now
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="flex -space-x-2">
                {["A", "B", "C", "D", "E"].map((l, i) => (
                  <div
                    key={i}
                    className="size-8 rounded-full border-2 border-background bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary"
                  >
                    {l}
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">5,000+</span> volunteers already joined
              </p>
            </div>
          </div>

          <div className="relative flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-700">
            <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-border shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80"
                alt="Volunteers working together at a community event"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/75">This week</p>
                <p className="font-heading text-xl font-bold">Tree plantation and youth mentoring drives are live</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Our Impact</p>
                  <h3 className="font-heading font-bold text-2xl text-foreground mt-1">Making a Difference</h3>
                </div>
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Heart className="size-5 text-primary fill-current" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {floatingStats.map(({ icon: Icon, value, label, color }) => (
                  <div key={label} className="flex flex-col gap-2 p-3 rounded-xl bg-muted transition-transform duration-300 hover:-translate-y-1">
                    <div className={`size-8 rounded-lg flex items-center justify-center ${color}`}>
                      <Icon className="size-4" />
                    </div>
                    <p className="font-heading font-bold text-lg text-foreground leading-none">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
