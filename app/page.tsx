import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { HeroSection } from '@/components/home/hero-section'
import { MissionSection } from '@/components/home/mission-section'
import { ImpactStats } from '@/components/home/impact-stats'
import { EventsPreview } from '@/components/home/events-preview'
import { VolunteerStories } from '@/components/home/volunteer-stories'
import { DonateCTA } from '@/components/home/donate-cta'

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16">
        <HeroSection />
        <MissionSection />
        <ImpactStats />
        <EventsPreview />
        <VolunteerStories />
        <DonateCTA />
      </main>
      <Footer />
    </div>
  )
}
