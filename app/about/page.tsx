"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Award,
  Calendar,
  Clock,
  Eye,
  GraduationCap,
  HandHeart,
  Heart,
  Laptop,
  MapPin,
  Sparkles,
  Sprout,
  Stethoscope,
  Target,
  Users,
} from "lucide-react"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const team = [
  { name: "Aarav Mehta", role: "Founder & CEO", city: "Delhi", initials: "AM" },
  { name: "Priya Nair", role: "Director of Programs", city: "Mumbai", initials: "PN" },
  { name: "Vikram Shah", role: "Head of Technology", city: "Bangalore", initials: "VS" },
  { name: "Sunita Rao", role: "Volunteer Coordinator", city: "Delhi", initials: "SR" },
  { name: "Rajan Kumar", role: "Finance Director", city: "Delhi", initials: "RK" },
  { name: "Meera Joshi", role: "Communications Lead", city: "Noida", initials: "MJ" },
]

const milestones = [
  { year: "2018", event: "Helping Hands Foundation was established in New Delhi with a small team of 12 volunteers." },
  { year: "2019", event: "Launched our first flagship program: the Education Drive reaching 500 underprivileged children." },
  { year: "2020", event: "Scaled to 1,000 volunteers and launched healthcare camps during COVID-19 relief operations." },
  { year: "2021", event: "Won the National NGO Excellence Award and expanded operations to 5 Indian cities." },
  { year: "2022", event: "Crossed 100 events milestone. Launched environmental initiatives and tree plantation drives." },
  { year: "2023", event: "Reached 3,000 volunteer mark. Launched our digital volunteer management platform." },
  { year: "2024", event: "Expanded to 10 cities. Launched AI-powered volunteer matching and certificate system." },
  { year: "2026", event: "Over 5,000 volunteers, 200+ events, and 50,000+ lives impacted across India." },
]

const programs = [
  { icon: GraduationCap, title: "Education Drive", desc: "Bringing quality education to underprivileged children through workshops, mentoring, and digital literacy programs." },
  { icon: Stethoscope, title: "Health Camps", desc: "Free medical checkups, medicines, and health awareness camps in underserved communities." },
  { icon: Sprout, title: "Green India", desc: "Tree plantation, cleanliness drives, and environmental awareness programs for a sustainable future." },
  { icon: HandHeart, title: "Women Empowerment", desc: "Skill development, legal awareness, and entrepreneurship programs for women." },
  { icon: Laptop, title: "Digital Inclusion", desc: "Bridging the digital divide with computer literacy and internet access programs for rural youth." },
  { icon: Sparkles, title: "Community Development", desc: "Building stronger communities through social welfare events and cultural programs." },
]

const eventStories = [
  {
    title: "Community Learning Circles",
    category: "Education",
    stat: "8 city workshops",
    location: "Delhi NCR",
    image:
      "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=1200&q=80",
    desc: "Volunteers run weekend classes, reading sessions, and digital basics for children who need steady academic support.",
  },
  {
    title: "Health Outreach Camps",
    category: "Healthcare",
    stat: "1,400 screenings",
    location: "Pune & Mumbai",
    image:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80",
    desc: "Medical volunteers coordinate checkups, wellness guidance, and referral support in underserved communities.",
  },
  {
    title: "Green Action Drives",
    category: "Environment",
    stat: "12,000 saplings",
    location: "Parks & schools",
    image:
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80",
    desc: "Local teams lead plantation, cleanup, and awareness events with residents, students, and civic partners.",
  },
  {
    title: "Youth Skill Labs",
    category: "Youth",
    stat: "900 learners",
    location: "Hybrid programs",
    image:
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
    desc: "Mentors help young people build confidence through communication, career readiness, and teamwork sessions.",
  },
]

export default function AboutPage() {
  const [activeStory, setActiveStory] = useState(0)
  const selectedStory = eventStories[activeStory]

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16">
        <section className="relative overflow-hidden bg-primary text-primary-foreground py-14 md:py-18">
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-35 saturate-125"
            autoPlay
            muted
            loop
            playsInline
            poster="https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=1600&q=80"
            aria-hidden="true"
          >
            <source
              src="https://videos.pexels.com/video-files/854322/854322-hd_1920_1080_25fps.mp4"
              type="video/mp4"
            />
          </video>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/82 to-foreground/75" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_18%,rgba(255,255,255,0.16),transparent_30%),radial-gradient(circle_at_82%_28%,color-mix(in_oklch,var(--brand-green),transparent_62%),transparent_34%)]" />
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="mb-4 bg-white/20 text-primary-foreground border-white/20 text-xs">
              Est. 2018 - New Delhi, India
            </Badge>
            <h1 className="font-heading text-4xl md:text-5xl font-bold mb-6 text-balance">
              About Helping Hands Foundation
            </h1>
            <p className="text-lg text-primary-foreground/80 leading-relaxed max-w-2xl mx-auto">
              We are a grassroots NGO committed to empowering underprivileged communities through
              volunteer-driven education, healthcare, environment, and social programs across India.
            </p>
          </div>
        </section>

        <section className="py-14 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 lg:gap-12 items-center">
              <div className="relative min-h-[420px] overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
                <img
                  key={selectedStory.image}
                  src={selectedStory.image}
                  alt={selectedStory.title}
                  className="absolute inset-0 h-full w-full object-cover animate-in fade-in zoom-in-95 duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute left-5 right-5 bottom-5 text-white">
                  <Badge className="mb-3 bg-white/20 text-white border-white/25">
                    {selectedStory.category}
                  </Badge>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold">
                    {selectedStory.title}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm md:text-base text-white/85 leading-relaxed">
                    {selectedStory.desc}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">
                  Events in action
                </p>
                <h2 className="font-heading text-3xl font-bold text-foreground mb-4">
                  See how volunteers turn plans into field impact
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Explore a few focus areas from our event calendar. Each program is built around local teams, practical goals, and measurable outcomes.
                </p>

                <div className="grid gap-3">
                  {eventStories.map((story, index) => {
                    const isActive = activeStory === index

                    return (
                      <button
                        key={story.title}
                        type="button"
                        onClick={() => setActiveStory(index)}
                        onMouseEnter={() => setActiveStory(index)}
                        className={`group rounded-xl border p-4 text-left transition-all duration-300 ${
                          isActive
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-heading font-semibold text-foreground">
                              {story.title}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span>{story.stat}</span>
                              <span className="size-1 rounded-full bg-muted-foreground/40" />
                              <span>{story.location}</span>
                            </div>
                          </div>
                          <span
                            className={`mt-1 size-3 rounded-full transition-all ${
                              isActive
                                ? "scale-125 bg-primary"
                                : "bg-border group-hover:bg-primary/50"
                            }`}
                          />
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 bg-muted/35 border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: Target,
                  title: "Our Mission",
                  color: "text-primary bg-primary/10",
                  desc: "To uplift underprivileged communities through structured volunteering, civic education, and grassroots social programs that create measurable, lasting change.",
                },
                {
                  icon: Eye,
                  title: "Our Vision",
                  color: "text-brand-green bg-brand-green/10",
                  desc: "A world where every individual has access to quality education, healthcare, and equal opportunity, regardless of economic background or geography.",
                },
                {
                  icon: Heart,
                  title: "Our Values",
                  color: "text-brand-orange bg-brand-orange/10",
                  desc: "Compassion, integrity, inclusivity, and accountability guide every program we run and every partnership we build.",
                },
              ].map(({ icon: Icon, title, color, desc }) => (
                <div key={title} className="group bg-card border border-border rounded-2xl p-8 flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
                  <div className={`size-12 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="size-6 transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <h2 className="font-heading font-bold text-xl text-foreground">{title}</h2>
                  <p className="text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-10 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { icon: Users, value: "5,000+", label: "Registered Volunteers" },
                { icon: Calendar, value: "200+", label: "Events Completed" },
                { icon: Clock, value: "1.2L+", label: "Hours Volunteered" },
                { icon: Award, value: "50,000+", label: "Lives Impacted" },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="group flex flex-col items-center gap-3 rounded-xl p-4 transition-colors hover:bg-muted/60">
                  <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1">
                    <Icon className="size-6 text-primary" />
                  </div>
                  <p className="font-heading font-bold text-3xl text-foreground">{value}</p>
                  <p className="text-sm text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-heading text-3xl font-bold text-foreground mb-4">Our Programs</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Six core program areas where we deploy volunteers to create lasting social change.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="group bg-card border border-border rounded-xl p-6 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md transition-all duration-300">
                  <div className="mb-4 size-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105" aria-hidden="true">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-heading font-semibold text-foreground mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 bg-muted/40 border-y border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-heading text-3xl font-bold text-foreground mb-4">Our Journey</h2>
              <p className="text-muted-foreground">From a small team of 12 to a movement of 5,000+.</p>
            </div>
            <div className="relative flex flex-col gap-0">
              <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border" aria-hidden="true" />
              {milestones.map(({ year, event }) => (
                <div key={year} className="group flex items-start gap-6 pb-8 last:pb-0 relative">
                  <div className="size-10 rounded-full bg-primary flex items-center justify-center shrink-0 z-10 transition-transform duration-300 group-hover:scale-110">
                    <span className="text-[10px] font-bold text-primary-foreground">{year.slice(2)}</span>
                  </div>
                  <div className="pt-1.5">
                    <span className="text-sm font-bold text-primary">{year}</span>
                    <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-heading text-3xl font-bold text-foreground mb-4">Our Team</h2>
              <p className="text-muted-foreground">The passionate people driving Helping Hands&apos; mission forward.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {team.map(({ name, role, city, initials }) => (
                <div key={name} className="group flex flex-col items-center gap-3 rounded-xl p-3 text-center transition-colors hover:bg-muted/60">
                  <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg transition-transform duration-300 group-hover:-translate-y-1">
                    {initials}
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">{name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{role}</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <MapPin className="size-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{city}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 bg-primary text-primary-foreground">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-heading text-3xl font-bold mb-4">Join Our Mission</h2>
            <p className="text-primary-foreground/80 mb-8 leading-relaxed">
              Whether you want to volunteer, donate, or partner with us, there are many ways to make a difference with Helping Hands Foundation.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/register-volunteer">Become a Volunteer</Link>
              </Button>
              <Button size="lg" className="bg-white/10 hover:bg-white/20 text-white border-white/20" variant="outline" asChild>
                <Link href="/donate">Donate Now</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
