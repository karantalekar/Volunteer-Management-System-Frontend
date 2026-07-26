"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Handshake,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Users,
} from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { API_BASE_URL } from "@/lib/api";
import { toast } from "sonner";

const contactInfo = [
  {
    icon: MapPin,
    label: "Address",
    value: "123, NGO Colony, Connaught Place, Mumbai, India - 411000",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+91 9552532978",
    href: "tel:+91 9552532978",
  },
  {
    icon: Mail,
    label: "Email",
    value: "info@helpinghands.org",
    href: "mailto:info@helpinghands.org",
  },
  {
    icon: Clock,
    label: "Office Hours",
    value: "Monday - Saturday, 9:00 AM - 6:00 PM IST",
  },
];

const inquiryTypes = [
  "Volunteer help",
  "Partnership",
  "Donation support",
  "Event query",
];

const faqs = [
  "Volunteer applications are reviewed within 48 hours.",
  "Corporate and college partners can request city-wise event plans.",
  "Donation receipts and 80G details are shared after verification.",
];

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || "Unable to send message");
      }

      setSent(true);
      toast.success("Message sent! We will get back to you within 24 hours.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to send message. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16">
        <section className="bg-primary text-primary-foreground py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 items-center">
              <div className="animate-in fade-in slide-in-from-left-4 duration-700">
                <p className="text-sm font-semibold uppercase tracking-wider text-primary-foreground/70 mb-2">
                  Contact the team
                </p>
                <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
                  Let&apos;s build your next impact step
                </h1>
                <p className="text-primary-foreground/80 text-lg leading-relaxed">
                  Ask about volunteering, events, partnerships, donation
                  records, or city-level programs. We route every message to the
                  right team.
                </p>
              </div>
              <div className="relative min-h-[260px] overflow-hidden rounded-2xl border border-white/20 animate-in fade-in slide-in-from-right-4 duration-700">
                <img
                  src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80"
                  alt="Team coordinating community outreach"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2 text-white">
                  {[
                    { icon: Users, label: "Volunteers" },
                    { icon: Handshake, label: "Partners" },
                    { icon: Mail, label: "Support" },
                  ].map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="rounded-lg bg-white/15 px-3 py-2 text-xs font-medium backdrop-blur-sm"
                    >
                      <Icon className="mb-1 size-4" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="flex flex-col gap-5">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
                    Get in Touch
                  </h2>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Choose a topic or send a detailed note. The team usually
                    responds within one working day.
                  </p>
                </div>

                <div className="grid gap-3">
                  {contactInfo.map(({ icon: Icon, label, value, href }) => (
                    <div
                      key={label}
                      className="group flex items-start gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-sm"
                    >
                      <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="size-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">
                          {label}
                        </p>
                        {href ? (
                          <a
                            href={href}
                            className="text-sm text-foreground hover:text-primary transition-colors font-medium"
                          >
                            {value}
                          </a>
                        ) : (
                          <p className="text-sm text-foreground font-medium leading-relaxed">
                            {value}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-muted/50 border border-border rounded-xl p-4">
                  <p className="font-heading font-semibold text-sm text-foreground mb-3">
                    Before you write
                  </p>
                  <div className="grid gap-2">
                    {faqs.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 size-4 text-brand-green shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
                  {sent ? (
                    <div className="flex flex-col items-center gap-4 py-10 text-center animate-in fade-in zoom-in-95 duration-500">
                      <div className="size-16 rounded-full bg-brand-green/10 flex items-center justify-center">
                        <CheckCircle2 className="size-8 text-brand-green" />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-xl text-foreground mb-2">
                          Message Sent!
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          Thank you for reaching out. Our team will get back to
                          you within 24 hours.
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSent(false);
                          setForm({
                            name: "",
                            email: "",
                            subject: "",
                            message: "",
                          });
                        }}
                      >
                        Send Another Message
                      </Button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmit}
                      className="flex flex-col gap-5"
                    >
                      <div>
                        <h2 className="font-heading text-xl font-bold text-foreground mb-1">
                          Send a Message
                        </h2>
                        <p className="text-muted-foreground text-sm">
                          Select a topic to help us route your request faster.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {inquiryTypes.map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              setForm((f) => ({ ...f, subject: type }))
                            }
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                              form.subject === type
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border text-muted-foreground hover:border-primary/40"
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="name">Full Name *</Label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="Your name"
                            value={form.name}
                            onChange={handleChange}
                            required
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label htmlFor="email">Email Address *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="subject">Subject</Label>
                        <Input
                          id="subject"
                          name="subject"
                          placeholder="e.g. Partnership Inquiry"
                          value={form.subject}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="message">Message *</Label>
                        <Textarea
                          id="message"
                          name="message"
                          rows={5}
                          placeholder="Tell us how we can help you or how you want to get involved..."
                          value={form.message}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full sm:w-auto"
                      >
                        {loading ? (
                          <>
                            <Loader2
                              data-icon="inline-start"
                              className="animate-spin"
                            />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send data-icon="inline-start" />
                            Send Message
                          </>
                        )}
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
