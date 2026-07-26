"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  Search,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Filter,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  fetchEvents,
  enrollVolunteer,
  unenrollVolunteer,
} from "@/lib/store/slices/eventSlice";
import { fetchCurrentUser } from "@/lib/store/slices/authSlice";
import { toast } from "sonner";

const categoryColors: Record<string, string> = {
  Environment: "bg-brand-green/10 text-brand-green border-brand-green/20",
  Healthcare: "bg-primary/10 text-primary border-primary/20",
  Education: "bg-brand-orange/10 text-brand-orange border-brand-orange/20",
  Social: "bg-violet-100 text-violet-700 border-violet-200",
};

const statusConfig = {
  upcoming: { label: "Upcoming", class: "bg-primary/10 text-primary" },
  ongoing: { label: "Ongoing", class: "bg-brand-green/10 text-brand-green" },
  completed: { label: "Completed", class: "bg-muted text-muted-foreground" },
  cancelled: {
    label: "Cancelled",
    class: "bg-destructive/10 text-destructive",
  },
};

interface EventCardProps {
  event: {
    _id: string;
    name: string;
    title?: string;
    description: string;
    category: string;
    location: string;
    date: string;
    status: "upcoming" | "ongoing" | "completed" | "cancelled";
    volunteersNeeded: number;
    enrolledVolunteers?: Array<string | { _id?: string; id?: string; name?: string; email?: string }>;
    hours?: number;
    isEnrolled?: boolean;
  };
  userVolunteerId?: string;
}

function EventCard({ event, userVolunteerId }: EventCardProps) {
  const dispatch = useAppDispatch();
  const [enrolled, setEnrolled] = useState(Boolean(event.isEnrolled));
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setEnrolled(Boolean(event.isEnrolled));
  }, [event.isEnrolled]);
  const statusCfg =
    statusConfig[event.status as keyof typeof statusConfig] ||
    statusConfig.upcoming;
  const categoryClass =
    categoryColors[event.category] || "bg-muted text-muted-foreground";
  const enrolledCount = event.enrolledVolunteers?.length || 0;
  const spotsLeft = event.volunteersNeeded - enrolledCount;
  const isFull = spotsLeft <= 0;

  const handleToggleEnrollment = async () => {
    if (!userVolunteerId || isSubmitting) return;

    setIsSubmitting(true);

    try {
      if (enrolled) {
        await dispatch(unenrollVolunteer(event._id)).unwrap();
        setEnrolled(false);
      } else {
        await dispatch(enrollVolunteer(event._id)).unwrap();
        setEnrolled(true);
        toast.success("Enrollment confirmed. Your event ticket is ready.", {
          action: {
            label: "View ticket",
            onClick: () => {
              window.location.href = "/dashboard/tickets";
            },
          },
        });
      }

      await dispatch(fetchEvents({}));
    } catch (error) {
      console.error("Event enrollment change failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border ${categoryClass}`}
            >
              {event.category}
            </span>
            <span
              className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${statusCfg.class}`}
            >
              {statusCfg.label}
            </span>
          </div>
          <h3 className="font-heading font-semibold text-foreground text-base leading-snug">
            {event.name || event.title}
          </h3>
        </div>
        {enrolled && event.status === "completed" && (
          <CheckCircle2 className="size-5 text-brand-green shrink-0" />
        )}
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
        {event.description}
      </p>

      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Calendar className="size-3.5" />
          {new Date(event.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="size-3.5" />
          {event.location}
        </span>
        {event.hours && (
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" />
            {event.hours}h
          </span>
        )}
        <span className="flex items-center gap-1">
          <Users className="size-3.5" />
          {spotsLeft > 0 ? `${spotsLeft} spots left` : "Full"}
        </span>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-border">
        {event.status === "upcoming" ? (
          <Button
            size="sm"
            variant={enrolled ? "outline" : "default"}
            disabled={(!enrolled && isFull) || isSubmitting}
            onClick={handleToggleEnrollment}
            className={
              enrolled
                ? "text-destructive hover:text-destructive hover:border-destructive/50"
                : ""
            }
          >
            {enrolled ? (
              <>
                <AlertCircle data-icon="inline-start" className="size-3.5" />{" "}
                Unenroll
              </>
            ) : isFull ? (
              "Full"
            ) : (
              "Enroll Now"
            )}
          </Button>
        ) : (
          <Badge variant="outline" className="text-xs">
            {event.hours || 0}h contributed
          </Badge>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-muted-foreground"
        >
          View Details <ChevronRight className="size-3.5 ml-0.5" />
        </Button>
      </div>
    </div>
  );
}

export default function DashboardEventsPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const dispatch = useAppDispatch();
  const { events, loading, error } = useAppSelector((state) => state.events);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const userVolunteerId = user?._id || (user as { id?: string } | null)?.id;
  const userEmail = user?.email?.trim().toLowerCase();
  const canViewEvents = user?.role === "admin" || user?.status === "active";

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && canViewEvents) {
      dispatch(fetchEvents({}));
    }
  }, [dispatch, isAuthenticated, canViewEvents]);

  const allEvents = events.map((event) => {
    const normalizedEnrollment = Array.isArray(event.enrolledVolunteers)
      ? event.enrolledVolunteers.some((entry) => {
          if (!entry) return false;
          if (typeof entry === "string") return entry === userVolunteerId;
          const enrolledEmail =
            (entry as { email?: string }).email?.trim().toLowerCase() || "";
          return (
            (entry as { _id?: { toString(): string } })?._id?.toString() ===
              userVolunteerId ||
            (entry as { toString(): string }).toString() === userVolunteerId ||
            Boolean(userEmail && enrolledEmail === userEmail)
          );
        })
      : false;

    return {
      ...event,
      id: event._id,
      title: event.name,
      isEnrolled: normalizedEnrollment,
      enrolled: normalizedEnrollment,
      enrolled_count: Array.isArray(event.enrolledVolunteers)
        ? event.enrolledVolunteers.length
        : 0,
      hours: 4,
    };
  });

  const myEvents = allEvents.filter((e) => e.isEnrolled);
  const browseEvents = allEvents.filter((e) => e.status === "upcoming");
  const categories = Array.from(
    new Set(allEvents.map((event) => event.category).filter(Boolean)),
  ).sort();
  const hasActiveFilters =
    search.trim() || categoryFilter !== "all" || statusFilter !== "all";

  const handleCategoryChange = (value: string | null) => {
    if (value) setCategoryFilter(value);
  };

  const handleStatusChange = (value: string | null) => {
    if (value) setStatusFilter(value);
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
  };

  const filterEvents = (eventList: typeof allEvents) =>
    eventList.filter((event) => {
      const query = search.trim().toLowerCase();
      const matchSearch =
        !query ||
        (event.title || event.name).toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query);
      const matchCategory =
        categoryFilter === "all" || event.category === categoryFilter;
      const matchStatus = statusFilter === "all" || event.status === statusFilter;

      return matchSearch && matchCategory && matchStatus;
    });

  const filteredMyEvents = filterEvents(myEvents);
  const filteredBrowseEvents = filterEvents(browseEvents);
  const filteredAllEvents = filterEvents(allEvents);

  if (!isAuthenticated) {
    return (
      <DashboardShell title="Events">
        <div className="text-center py-16 text-muted-foreground">
          <AlertCircle className="size-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Please log in to view events</p>
        </div>
      </DashboardShell>
    );
  }

  if (!canViewEvents) {
    return (
      <DashboardShell title="Events">
        <div className="mx-auto max-w-xl text-center py-16 text-muted-foreground">
          <AlertCircle className="size-12 mx-auto mb-3 text-brand-orange" />
          <p className="font-heading text-lg font-semibold text-foreground">
            Profile approval pending
          </p>
          <p className="text-sm mt-2">
            An admin must mark your volunteer profile as active before events are available here.
          </p>
          <Badge variant="outline" className="mt-4 capitalize">
            Current status: {user?.status || "pending"}
          </Badge>
        </div>
      </DashboardShell>
    );
  }

  if (loading) {
    return (
      <DashboardShell title="Events">
        <div className="text-center py-16 text-muted-foreground">
          <Calendar className="size-12 mx-auto mb-3 opacity-30 animate-pulse" />
          <p className="font-medium">Loading events...</p>
        </div>
      </DashboardShell>
    );
  }

  if (error) {
    return (
      <DashboardShell title="Events">
        <div className="text-center py-16 text-destructive">
          <AlertCircle className="size-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Failed to load events</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Events">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Events
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your event enrollments and discover new opportunities.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              className="pl-9 w-full sm:w-56"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={handleCategoryChange}>
            <SelectTrigger className="w-full sm:w-44">
              <Filter className="size-4 text-muted-foreground mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ongoing">Ongoing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear
            </Button>
          )}
          {!hasActiveFilters && (
            <Button variant="outline" size="sm" disabled>
            <Filter data-icon="inline-start" />
            Filter
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="my-events">
        <TabsList className="mb-6">
          <TabsTrigger value="my-events">
            My Events ({myEvents.length})
          </TabsTrigger>
          <TabsTrigger value="browse">
            Available Events ({browseEvents.length})
          </TabsTrigger>
          <TabsTrigger value="all-events">
            All Events ({allEvents.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-events">
          {filteredMyEvents.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Calendar className="size-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No events found</p>
              <p className="text-sm mt-1">Try changing your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredMyEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  userVolunteerId={userVolunteerId || ""}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="browse">
          {filteredBrowseEvents.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Calendar className="size-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No available events</p>
              <p className="text-sm mt-1">Try changing your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredBrowseEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  userVolunteerId={userVolunteerId || ""}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all-events">
          {filteredAllEvents.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Calendar className="size-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No events found</p>
              <p className="text-sm mt-1">Try changing your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredAllEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  userVolunteerId={userVolunteerId || ""}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </DashboardShell>
  );
}
