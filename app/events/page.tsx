"use client";

import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, MapPin, Users, Search, Filter } from "lucide-react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchEvents } from "@/lib/store/slices/eventSlice";

const CATEGORIES = [
  "All",
  "Education",
  "Healthcare",
  "Environment",
  "Women Empowerment",
  "Fundraising",
  "Empowerment",
  "Youth",
  "Social",
];

const categoryColors: Record<string, string> = {
  Environment: "bg-emerald-100 text-emerald-700",
  Healthcare: "bg-blue-100 text-blue-700",
  Health: "bg-blue-100 text-blue-700",
  Education: "bg-orange-100 text-orange-700",
  "Women Empowerment": "bg-rose-100 text-rose-700",
  Fundraising: "bg-teal-100 text-teal-700",
  Empowerment: "bg-rose-100 text-rose-700",
  Youth: "bg-violet-100 text-violet-700",
  Social: "bg-amber-100 text-amber-700",
};

const formatEventDate = (date: string) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date to be announced";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function EventsPage() {
  const dispatch = useAppDispatch();
  const { events: backendEvents, loading, error } = useAppSelector(
    (state) => state.events,
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    dispatch(fetchEvents({}));
  }, [dispatch]);

  const events = useMemo(
    () =>
      backendEvents.map((event) => {
        const volunteersNeeded = event.volunteersNeeded || 0;
        const enrolled = Array.isArray(event.enrolledVolunteers)
          ? event.enrolledVolunteers.length
          : 0;

        return {
          id: event._id,
          title: event.name,
          category: event.category,
          location: event.location,
          date: formatEventDate(event.date),
          volunteers: volunteersNeeded,
          enrolled,
          spotsLeft: Math.max(volunteersNeeded - enrolled, 0),
          progress:
            volunteersNeeded > 0
              ? Math.min((enrolled / volunteersNeeded) * 100, 100)
              : 0,
          status: event.status,
        };
      }),
    [backendEvents],
  );

  const availableCategories = useMemo(() => {
    const categories = new Set(CATEGORIES);
    backendEvents.forEach((event) => {
      if (event.category) categories.add(event.category);
    });
    return Array.from(categories);
  }, [backendEvents]);

  const filtered = events.filter((e) => {
    const matchSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || e.category === category;
    return matchSearch && matchCat;
  });

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16">
        {/* Header */}
        <section className="relative overflow-hidden bg-primary text-primary-foreground py-14">
          <video
            className="absolute inset-0 h-full w-full object-cover opacity-25 saturate-125"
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
          <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/86 to-foreground/82" />
          <div className="absolute inset-0 opacity-20 bg-[linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.14)_1px,transparent_1px)] bg-[size:42px_42px] animate-[event-grid_18s_linear_infinite]" />
          <div className="absolute inset-x-0 top-6 hidden md:flex justify-center overflow-hidden opacity-75">
            <div className="flex min-w-max gap-3 animate-[event-marquee_28s_linear_infinite]">
              {["Education Drive", "Health Camp", "Tree Plantation", "Youth Workshop", "Community Cleanup", "Women Empowerment"].map((item) => (
                <span key={item} className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className="absolute right-8 top-16 hidden lg:grid gap-3">
            {[
              ["18 Jun", "Air Pollution", "Delhi"],
              ["26 Jun", "Road Safety Rally", "Pune"],
              ["01 Aug", "Apply Check Event", "Pune"],
            ].map(([date, title, place], index) => (
              <div
                key={title}
                className="w-56 rounded-xl border border-white/20 bg-white/12 p-3 text-left shadow-lg backdrop-blur-md animate-[event-float_5s_ease-in-out_infinite]"
                style={{ animationDelay: `${index * 0.8}s` }}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-white/65">{date}</p>
                <p className="mt-1 text-sm font-semibold text-white">{title}</p>
                <p className="text-xs text-white/65">{place}</p>
              </div>
            ))}
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="font-heading text-4xl font-bold mb-3">
              Events
            </h1>
            <p className="text-primary-foreground/80 max-w-xl mx-auto">
              Browse real events that match your skills and passion.
              Every action counts.
            </p>
          </div>
        </section>

        <section className="py-10 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search events or locations..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <Filter className="size-4 text-muted-foreground shrink-0" />
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      category === cat
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Results */}
            <p className="text-sm text-muted-foreground mb-6">
              {loading
                ? "Loading events..."
                : `${filtered.length} ${filtered.length === 1 ? "event" : "events"} found`}
            </p>

            {error && (
              <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((event) => (
                <div
                  key={event.id}
                  className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow flex flex-col"
                >
                  <div className="h-2 bg-primary" />
                  <div className="p-6 flex flex-col gap-3 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-heading font-semibold text-foreground leading-snug">
                        {event.title}
                      </h3>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <Badge
                          className={`text-xs ${categoryColors[event.category] || "bg-muted text-muted-foreground"}`}
                          variant="secondary"
                        >
                          {event.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {event.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-1">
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
                        <span>
                          {event.enrolled}/{event.volunteers} enrolled
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{
                            width: `${event.progress}%`,
                          }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {event.spotsLeft} spots left
                      </p>
                    </div>
                    <Button size="sm" className="w-full" asChild>
                      <Link href="/dashboard/events">View & Enroll</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-64 rounded-xl border border-border bg-muted/40 animate-pulse"
                  />
                ))}
              </div>
            )}

            {!loading && filtered.length === 0 && (
              <div className="text-center py-20">
                <p className="text-muted-foreground">
                  {error
                    ? "Unable to load events right now."
                    : "No events found matching your search."}
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
