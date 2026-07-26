"use client";

import Image from "next/image";
import { useEffect } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Printer,
  Ticket,
  UserRound,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchCurrentUser } from "@/lib/store/slices/authSlice";
import { Event, fetchEvents } from "@/lib/store/slices/eventSlice";

type EnrolledVolunteer =
  | string
  | {
      _id?: string;
      id?: string;
      name?: string;
      email?: string;
    };

const getRecordId = (value: unknown) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const record = value as { _id?: unknown; id?: unknown };
    return String(record._id || record.id || "");
  }
  return String(value);
};

const isVolunteerEnrolled = (
  event: Event,
  userId: string,
  userEmail: string,
) =>
  Array.isArray(event.enrolledVolunteers) &&
  event.enrolledVolunteers.some((entry: EnrolledVolunteer) => {
    if (typeof entry === "string") return entry === userId;

    const enrolledId = getRecordId(entry);
    const enrolledEmail = entry.email?.trim().toLowerCase() || "";
    return (
      Boolean(userId && enrolledId === userId) ||
      Boolean(userEmail && enrolledEmail === userEmail)
    );
  });

const createTicketId = (eventId: string, volunteerId: string) => {
  const eventCode = eventId.replace(/[^a-zA-Z0-9]/g, "").slice(-7);
  const volunteerCode = volunteerId
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-5);
  return `HH-${eventCode || "EVENT"}-${volunteerCode || "GUEST"}`.toUpperCase();
};

const formatEventDate = (date: string) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

function EventTicket({
  event,
  volunteerName,
  volunteerId,
}: {
  event: Event;
  volunteerName: string;
  volunteerId: string;
}) {
  const ticketId = createTicketId(event._id, volunteerId);
  const isCancelled = event.status === "cancelled";
  const isExpired = event.status === "completed";
  const ticketStatus = isCancelled
    ? "Cancelled"
    : isExpired
      ? "Expired"
      : "Confirmed";

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border bg-card shadow-sm print:break-inside-avoid ${
        isExpired ? "border-muted-foreground/25 opacity-80" : "border-border"
      }`}
    >
      {isExpired && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
        >
          <span className="-rotate-12 select-none whitespace-nowrap font-heading text-6xl font-black tracking-[0.14em] text-destructive/15 sm:text-7xl lg:text-8xl">
            EXPIRED
          </span>
        </div>
      )}

      <div className="relative z-10 grid md:grid-cols-[1fr_180px]">
        <div className="relative p-6 sm:p-7">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-brand-green to-brand-orange" />

          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <Image
                src="/App_Logo.png"
                alt="Helping Hands Foundation"
                width={52}
                height={52}
                className="size-13 rounded-xl object-contain"
              />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Helping Hands Foundation
                </p>
                <h2 className="mt-1 font-heading text-xl font-bold text-foreground">
                  Volunteer Event Pass
                </h2>
              </div>
            </div>
            <Badge
              variant="outline"
              className={
                isCancelled
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : isExpired
                    ? "border-muted-foreground/30 bg-muted text-muted-foreground"
                  : "border-brand-green/30 bg-brand-green/10 text-brand-green"
              }
            >
              {ticketStatus}
            </Badge>
          </div>

          <h3 className="font-heading text-2xl font-bold text-foreground">
            {event.name}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{event.category}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Date
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {formatEventDate(event.date)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Venue
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {event.location}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UserRound className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Volunteer
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {volunteerName}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Event status
                </p>
                <p className="mt-0.5 text-sm font-semibold capitalize text-foreground">
                  {event.status}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-center border-t border-dashed border-border bg-muted/35 p-6 text-center md:border-l md:border-t-0">
          <span className="absolute -left-3 -top-3 hidden size-6 rounded-full border border-border bg-background md:block" />
          <span className="absolute -bottom-3 -left-3 hidden size-6 rounded-full border border-border bg-background md:block" />
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Ticket className="size-8" />
          </div>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Ticket ID
          </p>
          <p className="mt-1 break-all font-mono text-sm font-bold text-foreground">
            {ticketId}
          </p>
          <div
            className={`mt-4 flex items-center gap-1.5 text-xs font-medium ${
              isCancelled
                ? "text-destructive"
                : isExpired
                  ? "text-muted-foreground"
                  : "text-brand-green"
            }`}
          >
            {isExpired ? (
              <Clock3 className="size-3.5" />
            ) : isCancelled ? (
              <AlertCircle className="size-3.5" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            {isCancelled
              ? "Entry cancelled"
              : isExpired
                ? "Pass expired"
                : "Entry confirmed"}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TicketsPage() {
  const dispatch = useAppDispatch();
  const { events, loading, error } = useAppSelector((state) => state.events);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const volunteerId = getRecordId(user);
  const volunteerEmail = user?.email?.trim().toLowerCase() || "";
  const canViewTickets =
    user?.role === "admin" || user?.status === "active";

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchCurrentUser());
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && canViewTickets) dispatch(fetchEvents({}));
  }, [dispatch, isAuthenticated, canViewTickets]);

  const tickets = events
    .filter((event) =>
      isVolunteerEnrolled(event, volunteerId, volunteerEmail),
    )
    .sort(
      (first, second) =>
        new Date(first.date).getTime() - new Date(second.date).getTime(),
    );

  if (!isAuthenticated) {
    return (
      <DashboardShell title="Tickets">
        <EmptyState
          icon={AlertCircle}
          title="Please log in to view your tickets"
          description="Your event passes are available after you sign in."
        />
      </DashboardShell>
    );
  }

  if (!canViewTickets) {
    return (
      <DashboardShell title="Tickets">
        <EmptyState
          icon={Clock3}
          title="Profile approval pending"
          description="Tickets become available after an admin activates your volunteer profile."
        />
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Tickets">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            My Event Tickets
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A confirmed pass is generated automatically for every event you
            join.
          </p>
        </div>
        {tickets.length > 0 && (
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="print:hidden"
          >
            <Printer data-icon="inline-start" />
            Print tickets
          </Button>
        )}
      </div>

      {loading ? (
        <EmptyState
          icon={Ticket}
          title="Loading your tickets..."
          description="We are checking your confirmed event enrollments."
          pulse
        />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Tickets could not be loaded"
          description={error}
        />
      ) : tickets.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets yet"
          description="Enroll in an available event and your ticket will appear here immediately."
        />
      ) : (
        <div className="grid gap-5">
          {tickets.map((event) => (
            <EventTicket
              key={event._id}
              event={event}
              volunteerName={user?.name || "Volunteer"}
              volunteerId={volunteerId}
            />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  pulse = false,
}: {
  icon: typeof Ticket;
  title: string;
  description: string;
  pulse?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10">
        <Icon
          className={`size-7 text-primary ${pulse ? "animate-pulse" : ""}`}
        />
      </div>
      <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
        {title}
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
