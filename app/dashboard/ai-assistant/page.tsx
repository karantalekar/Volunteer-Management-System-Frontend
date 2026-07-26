"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Bot,
  Send,
  User,
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  ChevronRight,
  Users,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { askAssistant } from "@/lib/store/slices/aiSlice";
import { fetchCurrentUser } from "@/lib/store/slices/authSlice";
import {
  Event,
  enrollVolunteer,
  fetchEvents,
} from "@/lib/store/slices/eventSlice";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

type AssistantEvent = Event & {
  isEnrolled: boolean;
  spotsLeft: number;
};

const EVENT_HOURS = 4;
const suggestedPrompts = [
  "Show me upcoming events",
  "Show healthcare events near me",
  "Apply for the first event",
  "Which events match my skills?",
  "How do I get my certificate?",
];

const categoryKeywords: Record<string, string[]> = {
  Education: [
    "education",
    "teaching",
    "teach",
    "student",
    "school",
    "literacy",
  ],
  Healthcare: [
    "healthcare",
    "health",
    "medical",
    "blood",
    "clinic",
    "first aid",
  ],
  Environment: ["environment", "tree", "plantation", "clean", "green"],
  Social: ["social", "community", "senior", "support"],
  Fundraising: ["fundraising", "fund", "donation", "campaign"],
  Empowerment: ["empowerment", "women", "self-defense", "self defence"],
  Youth: ["youth", "sports", "young"],
};

const getEnrollmentId = (
  entry: NonNullable<Event["enrolledVolunteers"]>[number],
) => {
  if (typeof entry === "string") return entry;
  return entry?._id || entry?.id || "";
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const extractCategory = (text: string, events: AssistantEvent[]) => {
  const lower = text.toLowerCase();
  const eventCategories = Array.from(
    new Set(events.map((event) => event.category)),
  );

  for (const category of eventCategories) {
    if (lower.includes(category.toLowerCase())) return category;
  }

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((keyword) => lower.includes(keyword))) return category;
  }

  return "";
};

const extractStatus = (text: string): Event["status"] | "" => {
  const lower = text.toLowerCase();
  if (lower.includes("completed") || lower.includes("past")) return "completed";
  if (lower.includes("ongoing")) return "ongoing";
  if (lower.includes("cancelled") || lower.includes("canceled"))
    return "cancelled";
  if (
    lower.includes("upcoming") ||
    lower.includes("available") ||
    lower.includes("open")
  )
    return "upcoming";
  return "";
};

const extractLocation = (text: string, city?: string) => {
  const lower = text.toLowerCase();
  if ((lower.includes("near me") || lower.includes("my city")) && city)
    return city;

  const match = lower.match(
    /\b(?:in|near|at)\s+([a-z\s]+?)(?:\s+(?:event|events|camp|drive|workshop)|$)/,
  );
  return match?.[1]?.trim() || "";
};

const findEventByText = (
  text: string,
  events: AssistantEvent[],
  lastResults: AssistantEvent[],
) => {
  const lower = text.toLowerCase();
  const ordinalMatch = lower.match(
    /\b(first|1st|one|second|2nd|two|third|3rd|three)\b/,
  );
  if (ordinalMatch && lastResults.length > 0) {
    const word = ordinalMatch[1];
    const index = ["first", "1st", "one"].includes(word)
      ? 0
      : ["second", "2nd", "two"].includes(word)
        ? 1
        : 2;
    return lastResults[index];
  }

  const sorted = [...events].sort((a, b) => b.name.length - a.name.length);
  return sorted.find((event) => lower.includes(event.name.toLowerCase()));
};

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        className={cn(
          "size-8 rounded-full flex items-center justify-center shrink-0 mt-0.5",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted border border-border",
        )}
      >
        {isUser ? (
          <User className="size-4" />
        ) : (
          <Bot className="size-4 text-primary" />
        )}
      </div>
      <div
        className={cn(
          "max-w-[75%] flex flex-col gap-1",
          isUser ? "items-end" : "items-start",
        )}
      >
        <div
          className={cn(
            "px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line",
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-card border border-border text-foreground rounded-tl-sm",
          )}
        >
          {message.content}
        </div>
        <p className="text-[10px] text-muted-foreground px-1">
          {message.timestamp.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}

function EventResultCard({
  event,
  onApply,
  applying,
}: {
  event: AssistantEvent;
  onApply: (event: AssistantEvent) => void;
  applying: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {event.name}
          </p>
          <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="size-3" />
              {formatDate(event.date)}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3" />
              {event.location}
            </span>
          </div>
        </div>
        <Badge variant="outline" className="text-xs shrink-0">
          {event.category}
        </Badge>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="size-3" />
          {event.spotsLeft > 0 ? `${event.spotsLeft} spots left` : "Full"}
        </span>
        <Button
          size="sm"
          className="h-8 text-xs"
          disabled={
            event.isEnrolled ||
            event.status !== "upcoming" ||
            event.spotsLeft <= 0 ||
            applying === event._id
          }
          onClick={() => onApply(event)}
        >
          {event.isEnrolled ? (
            <>
              <CheckCircle2 data-icon="inline-start" />
              Applied
            </>
          ) : applying === event._id ? (
            "Applying..."
          ) : (
            "Apply"
          )}
        </Button>
      </div>
    </div>
  );
}

export default function AIAssistantPage() {
  const dispatch = useAppDispatch();
  const { events, loading: eventsLoading } = useAppSelector(
    (state) => state.events,
  );
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! Wel Come To NayePakh Foundation .",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultEvents, setResultEvents] = useState<AssistantEvent[]>([]);
  const [applying, setApplying] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userVolunteerId = user?._id || (user as { id?: string } | null)?.id;
  const canUseEventActions =
    user?.role === "admin" || user?.status === "active";

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && canUseEventActions) {
      dispatch(fetchEvents({}));
    }
  }, [dispatch, isAuthenticated, canUseEventActions]);

  const assistantEvents = useMemo<AssistantEvent[]>(() => {
    return events.map((event) => {
      const enrolledVolunteers = event.enrolledVolunteers || [];
      const isEnrolled = enrolledVolunteers.some(
        (entry) => getEnrollmentId(entry) === userVolunteerId,
      );
      return {
        ...event,
        isEnrolled,
        spotsLeft: Math.max(
          (event.volunteersNeeded || 0) - enrolledVolunteers.length,
          0,
        ),
      };
    });
  }, [events, userVolunteerId]);

  const quickStats = useMemo(() => {
    const myEvents = assistantEvents.filter((event) => event.isEnrolled);
    const completed = myEvents.filter((event) => event.status === "completed");
    const upcoming = assistantEvents.filter(
      (event) => event.status === "upcoming",
    );
    const nearby = user?.city
      ? upcoming.filter((event) =>
          event.location.toLowerCase().includes(user.city!.toLowerCase()),
        )
      : upcoming;

    return {
      hours: Math.max(
        user?.hoursContributed || 0,
        completed.length * EVENT_HOURS,
      ),
      upcoming: upcoming.length,
      nearby: nearby.length,
    };
  }, [assistantEvents, user]);

  const scrollToBottom = () =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addAssistantMessage = (content: string) => {
    setMessages((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${Math.random()}`,
        role: "assistant",
        content,
        timestamp: new Date(),
      },
    ]);
  };

  const applyToEvent = async (event: AssistantEvent) => {
    if (!canUseEventActions) {
      addAssistantMessage(
        "Your profile must be marked active by an admin before I can apply to events for you.",
      );
      return;
    }

    if (event.isEnrolled) {
      addAssistantMessage(`You are already enrolled in ${event.name}.`);
      return;
    }

    try {
      setApplying(event._id);
      await dispatch(enrollVolunteer(event._id)).unwrap();
      await dispatch(fetchEvents({}));
      toast.success(`Applied to ${event.name}`);
      addAssistantMessage(`Done. I applied you to ${event.name}.`);
    } catch (error) {
      addAssistantMessage(
        (error as string) || `I could not apply you to ${event.name}.`,
      );
    } finally {
      setApplying("");
    }
  };

  const filterEventsFromText = (text: string) => {
    const category = extractCategory(text, assistantEvents);
    const status = extractStatus(text);
    const location = extractLocation(text, user?.city);
    const lower = text.toLowerCase();
    const skillMatch =
      lower.includes("match my skill") ||
      lower.includes("my skills") ||
      lower.includes("recommended");

    let results = assistantEvents;

    if (status) results = results.filter((event) => event.status === status);
    if (
      !status &&
      (lower.includes("available") || lower.includes("upcoming"))
    ) {
      results = results.filter((event) => event.status === "upcoming");
    }
    if (category)
      results = results.filter((event) => event.category === category);
    if (location)
      results = results.filter((event) =>
        event.location.toLowerCase().includes(location.toLowerCase()),
      );
    if (skillMatch && user?.skills?.length) {
      const skills = user.skills.map((skill) => skill.toLowerCase());
      results = results.filter((event) =>
        skills.some(
          (skill) =>
            event.category.toLowerCase().includes(skill) ||
            event.name.toLowerCase().includes(skill) ||
            event.description.toLowerCase().includes(skill),
        ),
      );
    }

    results = [...results]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 6);
    setResultEvents(results);

    if (results.length === 0) {
      return "I could not find matching events. Try a broader search like “show upcoming events” or update your city and skills in Profile.";
    }

    const summary = results
      .slice(0, 4)
      .map(
        (event, index) =>
          `${index + 1}. ${event.name} - ${event.category}, ${event.location}, ${formatDate(event.date)} (${event.spotsLeft} spots left)`,
      )
      .join("\n");

    return `I found ${results.length} matching event${results.length === 1 ? "" : "s"}:\n\n${summary}\n\nYou can say “apply for the first event” or use the Apply button.`;
  };

  const answerLocally = async (text: string) => {
    const lower = text.toLowerCase();

    if (
      !canUseEventActions &&
      (lower.includes("event") ||
        lower.includes("apply") ||
        lower.includes("enroll") ||
        lower.includes("filter"))
    ) {
      return (
        "Your volunteer profile must be approved by an admin before I can show or apply to dashboard events. Current status: " +
        (user?.status || "pending") +
        "."
      );
    }

    if (
      lower.includes("apply") ||
      lower.includes("enroll") ||
      lower.includes("join")
    ) {
      const target = findEventByText(text, assistantEvents, resultEvents);
      if (!target) {
        const upcoming = assistantEvents
          .filter((event) => event.status === "upcoming")
          .slice(0, 5);
        setResultEvents(upcoming);
        return "Which event should I apply to? I listed upcoming options on the right. You can say “apply for the first event” or use an event name.";
      }

      await applyToEvent(target);
      return "";
    }

    if (
      lower.includes("filter") ||
      lower.includes("show") ||
      lower.includes("find") ||
      lower.includes("event") ||
      lower.includes("near me") ||
      lower.includes("recommended")
    ) {
      return filterEventsFromText(text);
    }

    if (lower.includes("hour") || lower.includes("contribution")) {
      return `You have ${quickStats.hours} contribution hour${quickStats.hours === 1 ? "" : "s"} recorded. Completed enrolled events also count toward certificates and milestones.`;
    }

    if (lower.includes("certificate") || lower.includes("cert")) {
      const completed = assistantEvents.filter(
        (event) => event.isEnrolled && event.status === "completed",
      );
      return completed.length
        ? `You have ${completed.length} completed event${completed.length === 1 ? "" : "s"} eligible for certificates. Open Dashboard > Certificates to preview and download them.`
        : "Certificates appear after an event you joined is marked completed by an admin.";
    }

    if (lower.includes("skill")) {
      return "You can improve matching by adding skills in Profile. I can recommend events based on your skills if you ask “which events match my skills?”";
    }

    return null;
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages((previous) => [...previous, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const localReply = await answerLocally(text.trim());
      if (localReply) {
        addAssistantMessage(localReply);
      } else if (localReply === null) {
        const reply = await dispatch(askAssistant(text)).unwrap();
        addAssistantMessage(reply);
      }
    } catch (error) {
      addAssistantMessage(
        (error as string) ||
          "I could not complete that request right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell title="AI Assistant">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            AI Assistant
          </h2>
          <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
            Actions enabled
          </Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          Ask questions, filter events, or apply to events directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="hidden lg:flex flex-col gap-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="size-4 text-brand-orange" />
              <p className="text-sm font-semibold text-foreground">
                Try asking
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-left text-xs text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-lg transition-colors flex items-center justify-between group"
                >
                  <span>{prompt}</span>
                  <ChevronRight className="size-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs font-semibold text-foreground mb-3">
              Quick Stats
            </p>
            <div className="flex flex-col gap-2.5">
              {[
                {
                  icon: Clock,
                  label: "Contribution hours",
                  value: `${quickStats.hours}h`,
                },
                {
                  icon: Calendar,
                  label: "Upcoming events",
                  value: eventsLoading ? "..." : quickStats.upcoming.toString(),
                },
                {
                  icon: MapPin,
                  label: "Events nearby",
                  value: eventsLoading ? "..." : quickStats.nearby.toString(),
                },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="size-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {label}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-foreground">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4 flex-1 min-h-0">
            <p className="text-xs font-semibold text-foreground mb-3">
              Event Results
            </p>
            <div className="flex flex-col gap-2 overflow-y-auto max-h-[360px] pr-1">
              {resultEvents.length === 0 ? (
                <div className="text-xs text-muted-foreground rounded-lg bg-muted/40 p-3">
                  Filter or ask for events to see actionable results here.
                </div>
              ) : (
                resultEvents.map((event) => (
                  <EventResultCard
                    key={event._id}
                    event={event}
                    onApply={applyToEvent}
                    applying={applying}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 flex flex-col bg-card border border-border rounded-xl overflow-hidden max-h-[calc(100vh-190px)]">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
            <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="size-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Helping Hands Assistant
              </p>
              <p className="text-xs text-brand-green flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-brand-green inline-block" />
                Online
              </p>
            </div>
          </div>

          <div className="overflow-y-auto p-4 flex flex-col gap-4 max-h-[calc(100vh-330px)] min-h-[260px]">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="size-8 rounded-full bg-muted border border-border flex items-center justify-center shrink-0">
                  <Bot className="size-4 text-primary" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                  {[0, 1, 2].map((index) => (
                    <div
                      key={index}
                      className="size-2 rounded-full bg-muted-foreground/40 animate-bounce"
                      style={{ animationDelay: `${index * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <Separator />

          <div className="p-4 flex gap-2">
            <Input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="Ask, filter, or say apply for an event..."
              className="flex-1"
              disabled={loading}
            />
            <Button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              size="sm"
              className="px-3"
            >
              <Send className="size-4" />
              <span className="sr-only">Send message</span>
            </Button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
