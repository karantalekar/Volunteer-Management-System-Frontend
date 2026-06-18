"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  fetchEvents,
  deleteEvent,
  updateEvent,
} from "@/lib/store/slices/eventSlice";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PlusCircle,
  Search,
  Calendar,
  MapPin,
  Users,
  Clock,
  Edit,
  Trash2,
  Eye,
  Filter,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

const statusConfig = {
  upcoming: {
    label: "Upcoming",
    class: "bg-primary/10 text-primary border-primary/20",
  },
  ongoing: {
    label: "Ongoing",
    class: "bg-brand-green/10 text-brand-green border-brand-green/20",
  },
  completed: {
    label: "Completed",
    class: "bg-muted text-muted-foreground border-border",
  },
  cancelled: {
    label: "Cancelled",
    class: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

const categoryColors: Record<string, string> = {
  Environment: "bg-brand-green text-white",
  Healthcare: "bg-primary text-primary-foreground",
  Education: "bg-brand-orange text-white",
  Social: "bg-violet-600 text-white",
};

export default function AdminEventsPage() {
  const dispatch = useAppDispatch();
  const {
    events: backendEvents,
    loading,
    error,
  } = useAppSelector((state) => state.events);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(fetchEvents({}));
  }, [dispatch]);

  // Transform backend data to match display format
  const events = backendEvents.map((event: any) => ({
    id: event._id,
    title: event.name,
    category: event.category,
    location: event.location,
    date: event.date,
    endDate: event.endDate,
    hours: 4,
    status: event.status,
    volunteersNeeded: event.volunteersNeeded,
    enrolled: event.enrolledVolunteers?.length || 0,
    organizer: "Admin",
    description: event.description,
    createdAt: event.createdAt,
  }));

  const filtered = events.filter((e: any) => {
    const matchSearch =
      !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDelete = async (eventId: string) => {
    setDeleting(true);
    try {
      await dispatch(deleteEvent(eventId)).unwrap();
      toast.success("Event deleted successfully");
      setSelectedEvent(null);
    } catch (err: any) {
      toast.error(err || "Failed to delete event");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <DashboardShell title="Events">
        <div className="text-center py-16 text-muted-foreground">
          <p className="font-medium">Loading events...</p>
        </div>
      </DashboardShell>
    );
  }

  if (error) {
    return (
      <DashboardShell title="Events">
        <div className="text-center py-16 text-destructive">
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
            Create and manage all volunteering events — {events.length} total.
          </p>
        </div>
        <Link href="/admin/events/create">
          <Button size="sm">
            <PlusCircle data-icon="inline-start" />
            Create Event
          </Button>
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total", count: events.length },
          {
            label: "Upcoming",
            count: events.filter((e) => e.status === "upcoming").length,
          },
          {
            label: "Completed",
            count: events.filter((e) => e.status === "completed").length,
          },
          {
            label: "Total Enrolled",
            count: events.reduce((s, e) => s + e.enrolled, 0),
          },
        ].map(({ label, count }) => (
          <div
            key={label}
            className="bg-card border border-border rounded-xl p-4 text-center"
          >
            <p className="font-heading font-bold text-2xl text-foreground">
              {count}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v || "all")}
        >
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="size-4 text-muted-foreground mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Events grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((event) => {
          const fillPct = Math.round(
            (event.enrolled / event.volunteersNeeded) * 100,
          );
          const statusCfg =
            statusConfig[event.status as keyof typeof statusConfig] ||
            statusConfig.upcoming;
          const catClass =
            categoryColors[event.category] || "bg-muted text-foreground";

          console.log(
            `Admin - Event ${event.title} status: "${event.status}"`,
            {
              found: !!statusConfig[event.status as keyof typeof statusConfig],
              usedFallback:
                !statusConfig[event.status as keyof typeof statusConfig],
              config: statusCfg,
            },
          );
          return (
            <div
              key={event.id}
              className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 transition-colors"
            >
              <div
                className={`h-1.5 ${event.category === "Environment" ? "bg-brand-green" : event.category === "Healthcare" ? "bg-primary" : event.category === "Education" ? "bg-brand-orange" : "bg-violet-600"}`}
              />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap gap-1.5 mb-1.5">
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${catClass}`}
                      >
                        {event.category}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${statusCfg.class}`}
                      >
                        {statusCfg.label}
                      </Badge>
                    </div>
                    <h3 className="font-heading font-semibold text-foreground text-sm leading-snug">
                      {event.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    {new Date(event.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {event.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {event.hours}h
                  </span>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Users className="size-3.5" />
                      Enrollment
                    </span>
                    <span className="font-medium text-foreground">
                      {event.enrolled}/{event.volunteersNeeded}
                    </span>
                  </div>
                  <Progress value={fillPct} className="h-1.5" />
                  {event.volunteersNeeded - event.enrolled < 10 &&
                    event.status === "upcoming" && (
                      <p className="text-[10px] text-brand-orange mt-1 flex items-center gap-1">
                        <AlertTriangle className="size-3" />
                        Only {event.volunteersNeeded - event.enrolled} spots
                        left!
                      </p>
                    )}
                </div>

                <div className="flex gap-2 pt-3 border-t border-border">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs"
                    onClick={() => setSelectedEvent(event)}
                  >
                    <Eye data-icon="inline-start" />
                    View
                  </Button>
                  <Link href={`/admin/events/${event.id}`}>
                    <Button size="sm" variant="outline" className="w-full">
                      <Edit className="size-4" />
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="px-2.5"
                    onClick={() => handleDelete(event.id)}
                    disabled={deleting}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Calendar className="size-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No events found</p>
        </div>
      )}

      {/* Event detail dialog */}
      <Dialog
        open={!!selectedEvent}
        onOpenChange={() => setSelectedEvent(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Event Details</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="flex flex-col gap-4">
              <div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${categoryColors[selectedEvent.category] || "bg-muted"}`}
                  >
                    {selectedEvent.category}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-xs ${statusConfig[selectedEvent.status as keyof typeof statusConfig].class}`}
                  >
                    {
                      statusConfig[
                        selectedEvent.status as keyof typeof statusConfig
                      ].label
                    }
                  </Badge>
                </div>
                <h3 className="font-heading font-bold text-foreground text-lg">
                  {selectedEvent.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedEvent.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    icon: Calendar,
                    label: "Date",
                    value: new Date(selectedEvent.date).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "long", year: "numeric" },
                    ),
                  },
                  {
                    icon: MapPin,
                    label: "Location",
                    value: selectedEvent.location,
                  },
                  {
                    icon: Clock,
                    label: "Duration",
                    value: `${selectedEvent.hours} hours`,
                  },
                  {
                    icon: Users,
                    label: "Enrolled",
                    value: `${selectedEvent.enrolled}/${selectedEvent.volunteersNeeded}`,
                  },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-2">
                    <Icon className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium text-foreground">
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Progress
                value={Math.round(
                  (selectedEvent.enrolled / selectedEvent.volunteersNeeded) *
                    100,
                )}
                className="h-2"
              />

              <div className="flex gap-2">
                <Link href={`/admin/events/${selectedEvent.id}`}>
                  <Button variant="outline" className="flex-1" size="sm">
                    <Edit data-icon="inline-start" />
                    Edit Event
                  </Button>
                </Link>
                {selectedEvent.status === "upcoming" && (
                  <Button
                    className="flex-1"
                    size="sm"
                    onClick={async () => {
                      setDeleting(true);
                      try {
                        await dispatch(
                          updateEvent({
                            id: selectedEvent.id,
                            data: { status: "completed" },
                          }),
                        ).unwrap();
                        toast.success("Event marked as completed");
                        setSelectedEvent(null);
                        dispatch(fetchEvents({}));
                      } catch (err: any) {
                        toast.error(err || "Failed to update event status");
                      } finally {
                        setDeleting(false);
                      }
                    }}
                    disabled={deleting}
                  >
                    <CheckCircle data-icon="inline-start" />
                    Mark Complete
                  </Button>
                )}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(selectedEvent.id)}
                  disabled={deleting}
                >
                  <Trash2 data-icon="inline-start" />
                  {deleting ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
