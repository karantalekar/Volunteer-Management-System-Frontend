import Link from "next/link"
import { ArrowRight, Heart, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"

const amounts = [500, 1000, 2500, 5000]

export function DonateCTA() {
  return (
    <section className="py-14 bg-primary text-primary-foreground overflow-hidden relative">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8 items-center">
          <div className="flex flex-col gap-5">
            <div className="size-12 rounded-xl bg-white/10 flex items-center justify-center">
              <Heart className="size-6 fill-current" />
            </div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-balance leading-tight">
              Your Donation Creates Real Change
            </h2>
            <p className="text-primary-foreground/80 leading-relaxed">
              Every contribution supports classrooms, health camps, environmental drives, and emergency outreach. Donors receive transparent impact updates from the field.
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {["80G tax exemption", "Monthly impact report", "Direct program funding", "Secure donation record"].map((item) => (
                <div key={item} className="rounded-lg border border-white/15 bg-white/10 px-3 py-2">
                  {item}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-sm text-primary-foreground/70">
              <Shield className="size-4" />
              <span>Secured donation flow - 100% transparent utilization</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[0.9fr_1.1fr] gap-4">
            <div className="relative min-h-[290px] overflow-hidden rounded-2xl border border-white/20">
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=80"
                alt="Community donation and relief supplies"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 font-heading text-xl font-bold text-white">
                Small gifts become books, medicine, meals, and safer communities.
              </p>
            </div>

            <div className="bg-white/10 rounded-2xl p-5 backdrop-blur-sm border border-white/20">
              <p className="font-heading font-semibold text-sm mb-4 text-primary-foreground/80">Choose Amount</p>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {amounts.map((amount) => (
                  <Link
                    key={amount}
                    href={`/donate?amount=${amount}`}
                    className="flex items-center justify-center py-3 rounded-xl border-2 border-white/30 hover:border-white hover:bg-white/10 transition-all text-sm font-semibold"
                  >
                    Rs {amount.toLocaleString()}
                  </Link>
                ))}
              </div>
              <Button
                size="lg"
                className="w-full bg-white text-primary hover:bg-white/90 font-semibold"
                asChild
              >
                <Link href="/donate">
                  Donate Custom Amount
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <p className="text-xs text-center text-primary-foreground/65 mt-3">
                Rs 500 can buy books for 5 children. Rs 2,500 can support a health camp.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
