"use client";

import Link from "next/link";
import { useAppSelector, useAppDispatch } from "@/lib/store/hooks";
import { logout } from "@/lib/store/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronDown, LayoutDashboard, User, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";

export default function ClientAuthNav() {
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleLogout = () => {
    dispatch(logout());
    router.push("/");
  };

  const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

  if (isAuthenticated && user) {
    return (
      <div className="hidden md:flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border hover:bg-muted transition-colors outline-none">
            <Avatar className="size-6">
              {user.avatar && (
                <AvatarImage src={user.avatar} alt={user.name || "Profile photo"} />
              )}
              <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                {user.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium max-w-24 truncate">
              {user.name}
            </span>
            <ChevronDown className="size-3 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => router.push(dashboardPath)}>
              <LayoutDashboard data-icon="inline-start" />
              Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => router.push(`${dashboardPath}/profile`)}
            >
              <User data-icon="inline-start" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut data-icon="inline-start" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className="hidden md:flex items-center gap-3">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/login">Login</Link>
      </Button>
      <Button size="sm" asChild className="bg-primary hover:bg-primary/90">
        <Link href="/register">Get Started</Link>
      </Button>
    </div>
  );
}
