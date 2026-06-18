"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Filter,
  Gift,
  Search,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchDonations } from "@/lib/store/slices/donationSlice";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const statusConfig = {
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    class: "border-brand-green/30 text-brand-green bg-brand-green/5",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    class: "border-brand-orange/30 text-brand-orange bg-brand-orange/5",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    class: "border-destructive/30 text-destructive bg-destructive/5",
  },
};

const purposeColors: Record<string, string> = {
  Education: "bg-brand-orange/10 text-brand-orange",
  Healthcare: "bg-primary/10 text-primary",
  Environment: "bg-brand-green/10 text-brand-green",
  Social: "bg-violet-100 text-violet-700",
  General: "bg-muted text-muted-foreground",
};

const formatCurrency = (amount: number) =>
  amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const formatCompactCurrency = (amount: number) => {
  if (amount >= 100000) return `Rs. ${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `Rs. ${(amount / 1000).toFixed(1)}K`;
  return `Rs. ${amount.toLocaleString("en-IN")}`;
};

const getRecentMonths = () => {
  const now = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 6 + index, 1);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: MONTHS[date.getMonth()],
      amount: 0,
      count: 0,
    };
  });
};

export default function AdminDonationsPage() {
  const dispatch = useAppDispatch();
  const { donations, loading, error } = useAppSelector((state) => state.donations);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    dispatch(fetchDonations({ page: 1, limit: 1000 }));
  }, [dispatch]);

  const monthlyRevenue = useMemo(() => {
    const months = getRecentMonths();
    const byKey = new Map(months.map((month) => [month.key, month]));

    donations
      .filter((donation) => donation.status === "completed")
      .forEach((donation) => {
        const date = new Date(donation.createdAt);
        if (Number.isNaN(date.getTime())) return;

        const month = byKey.get(`${date.getFullYear()}-${date.getMonth()}`);
        if (!month) return;

        month.amount += donation.amount;
        month.count += 1;
      });

    return months;
  }, [donations]);

  const filtered = donations.filter((donation) => {
    const query = search.toLowerCase();
    const matchSearch =
      !query ||
      donation.donorName.toLowerCase().includes(query) ||
      donation.donorEmail.toLowerCase().includes(query);
    const matchStatus = statusFilter === "all" || donation.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const completedDonations = donations.filter((donation) => donation.status === "completed");
  const pendingDonations = donations.filter((donation) => donation.status === "pending");
  const failedDonations = donations.filter((donation) => donation.status === "failed");
  const totalCollected = completedDonations.reduce((sum, donation) => sum + donation.amount, 0);
  const totalPending = pendingDonations.reduce((sum, donation) => sum + donation.amount, 0);
  const avgDonation = Math.round(totalCollected / Math.max(1, completedDonations.length));

  const handleStatusFilterChange = (value: string | null) => {
    if (value) setStatusFilter(value);
  };

  return (
    <DashboardShell title="Donations">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Donations
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Track and manage real donations received by the foundation.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="size-4" />
            Unable to load donations
          </div>
          <p className="mt-1">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Total Collected",
            value: formatCompactCurrency(totalCollected),
            icon: Gift,
            color: "text-brand-green",
            bg: "bg-brand-green/10",
          },
          {
            label: "Pending",
            value: formatCompactCurrency(totalPending),
            icon: Clock,
            color: "text-brand-orange",
            bg: "bg-brand-orange/10",
          },
          {
            label: "Avg Donation",
            value: formatCompactCurrency(avgDonation),
            icon: TrendingUp,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Completed / Failed",
            value: `${completedDonations.length}/${failedDonations.length}`,
            icon: CheckCircle2,
            color: "text-violet-600",
            bg: "bg-violet-50",
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5">
            <div className={`size-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
              <Icon className={`size-5 ${color}`} />
            </div>
            <p className="font-heading font-bold text-2xl text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-foreground">
            Monthly Donations
          </h3>
          <Badge variant="secondary" className="text-xs">
            Live data
          </Badge>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={monthlyRevenue}>
            <defs>
              <linearGradient id="donationGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="oklch(0.56 0.18 145)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="oklch(0.56 0.18 145)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.005 240)" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `Rs. ${Number(value) / 1000}K`}
            />
            <Tooltip
              contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              formatter={(value) => [formatCurrency(Number(value || 0)), "Amount"]}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="oklch(0.56 0.18 145)"
              strokeWidth={2}
              fill="url(#donationGrad)"
              name="Amount"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by donor name or email..."
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="size-4 text-muted-foreground mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="hidden md:block px-5 py-3 border-b border-border bg-muted/30">
          <div className="grid grid-cols-[1fr_110px_120px_120px_120px] gap-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            <span>Donor</span>
            <span>Amount</span>
            <span>Purpose</span>
            <span>Status</span>
            <span>Date</span>
          </div>
        </div>

        <div className="flex flex-col">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground">
              Loading donations...
            </div>
          ) : (
            filtered.map((donation, index) => {
              const statusCfg = statusConfig[donation.status];
              const StatusIcon = statusCfg.icon;
              return (
                <div key={donation._id}>
                  <div className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-[1fr_110px_120px_120px_120px] gap-3 md:gap-4 md:items-center hover:bg-muted/20 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                        {donation.donorName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {donation.donorName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {donation.donorEmail}
                        </p>
                      </div>
                    </div>
                    <p className="font-heading font-semibold text-foreground text-sm">
                      {formatCurrency(donation.amount)}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium w-fit ${purposeColors[donation.purpose] || purposeColors.General}`}>
                      {donation.purpose}
                    </span>
                    <Badge variant="outline" className={`text-xs w-fit gap-1 ${statusCfg.class}`}>
                      <StatusIcon className="size-3" />
                      {statusCfg.label}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      {new Date(donation.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  {index < filtered.length - 1 && <Separator />}
                </div>
              );
            })
          )}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            <Gift className="size-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium text-sm">No donations found</p>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
