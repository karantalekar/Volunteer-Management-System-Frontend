"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/lib/store/hooks";
import { logout } from "@/lib/store/slices/authSlice";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  User,
  Calendar,
  Award,
  Bot,
  LogOut,
  X,
  ChevronRight,
  Clock,
  Gift,
  BarChart3,
  Users,
  Settings,
  PlusCircle,
  Ticket,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const volunteerNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/events", label: "My Events", icon: Calendar },
  { href: "/dashboard/tickets", label: "Tickets", icon: Ticket },
  { href: "/dashboard/contributions", label: "Contributions", icon: Clock },
  { href: "/dashboard/certificates", label: "Certificates", icon: Award },
  { href: "/dashboard/ai-assistant", label: "AI Assistant", icon: Bot },
];

const adminNav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Profile", icon: User },
  { href: "/admin/volunteers", label: "Volunteers", icon: Users },
  { href: "/admin/events", label: "Events", icon: Calendar },
  { href: "/admin/donations", label: "Donations", icon: Gift },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/ai-matching", label: "AI Matching", icon: Bot },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  mobile?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobile = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayUser = mounted ? user : null;
  const isAdmin = displayUser?.role === "admin";
  const navItems = isAdmin ? adminNav : volunteerNav;

  const handleLogout = () => {
    dispatch(logout());
    router.push("/");
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-sidebar text-sidebar-foreground",
        mobile ? "w-64" : "w-64 border-r border-sidebar-border",
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-sidebar-border shrink-0">
        <Link href="/" className="flex items-center" aria-label="Helping Hands Foundation home">
          <Image
            src="/App_Logo.png"
            alt="Helping Hands Foundation"
            width={44}
            height={44}
            priority
            className="size-11 rounded-xl object-contain"
          />
        </Link>
        {mobile && (
          <button
            onClick={onClose}
            className="text-sidebar-foreground/60 hover:text-sidebar-foreground"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-sidebar-accent">
          <Avatar className="size-9" suppressHydrationWarning>
            {displayUser?.avatar && (
              <AvatarImage src={displayUser.avatar} alt={displayUser?.name || "Profile photo"} />
            )}
            <AvatarFallback
              className="bg-primary text-primary-foreground text-xs font-bold"
              suppressHydrationWarning
            >
              {displayUser?.name?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-semibold text-sidebar-foreground truncate"
              suppressHydrationWarning
            >
              {displayUser?.name || "User"}
            </p>
            <p
              className="text-xs text-sidebar-foreground/60 capitalize"
              suppressHydrationWarning
            >
              {displayUser?.role || "volunteer"}
            </p>
          </div>
          <ChevronRight className="size-4 text-sidebar-foreground/40 shrink-0" />
        </div>
      </div>

      {/* Nav */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1"
        suppressHydrationWarning
      >
        <div suppressHydrationWarning>
          {isAdmin && (
            <Link
              href="/admin/events/create"
              className="flex items-center gap-2 px-3 py-2 mb-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              <PlusCircle className="size-4" />
              New Event
            </Link>
          )}
        </div>
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href ||
            (href !== "/dashboard" &&
              href !== "/admin" &&
              pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent",
              )}
            >
              <Icon className={cn("size-4", isActive ? "text-primary" : "")} />
              {label}
              {isActive && (
                <div className="ml-auto size-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="size-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
