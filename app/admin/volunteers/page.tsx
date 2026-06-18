"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  UserPlus,
  Filter,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Award,
  Edit,
  Trash2,
  Loader2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  fetchVolunteers,
  updateVolunteer,
  deleteVolunteer,
} from "@/lib/store/slices/volunteerSlice";

const statusConfig = {
  active: {
    label: "Active",
    icon: CheckCircle2,
    class: "border-brand-green/30 text-brand-green bg-brand-green/5",
  },
  pending: {
    label: "Pending",
    icon: AlertCircle,
    class: "border-brand-orange/30 text-brand-orange bg-brand-orange/5",
  },
  inactive: {
    label: "Inactive",
    icon: XCircle,
    class: "border-muted-foreground/30 text-muted-foreground bg-muted",
  },
};

const SKILLS = [
  "Teaching",
  "Design",
  "Development",
  "Fundraising",
  "Healthcare",
  "Event Mgmt",
];

export default function AdminVolunteersPage() {
  const dispatch = useAppDispatch();
  const { volunteers, loading, error } = useAppSelector((s) => s.volunteers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedVolunteer, setSelectedVolunteer] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    city: "",
    notes: "",
    status: "pending",
  });
  const [editSkills, setEditSkills] = useState<string[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    dispatch(fetchVolunteers({}));
  }, [dispatch]);

  const safeVolunteers = Array.isArray(volunteers) ? volunteers : [];
  const handleStatusFilterChange = (value: string | null) => {
    if (value !== null) {
      setStatusFilter(value);
    }
  };
  const filtered = safeVolunteers.filter((v) => {
    const matchSearch =
      !search ||
      v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.email?.toLowerCase().includes(search.toLowerCase()) ||
      (v.city && v.city.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = statusFilter === "all" || v.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const openVolunteer = (volunteer: any) => {
    setSelectedVolunteer(volunteer);
    setEditForm({
      name: volunteer.name || "",
      phone: volunteer.phone || "",
      city: volunteer.city || "",
      notes: volunteer.notes || "",
      status: volunteer.status || "pending",
    });
    setEditSkills(volunteer.skills || []);
  };

  const toggleEditSkill = (skill: string) => {
    setEditSkills((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill],
    );
  };

  const handleSaveProfile = async () => {
    if (!selectedVolunteer?._id) return;

    setIsUpdating(true);
    try {
      const result = await dispatch(
        updateVolunteer({
          id: selectedVolunteer._id,
          data: {
            ...editForm,
            skills: editSkills,
          } as any,
        }),
      ).unwrap();
      const updated = result.data || result;
      toast.success("Volunteer profile updated");
      setSelectedVolunteer(updated);
      dispatch(fetchVolunteers({}));
    } catch (err: any) {
      toast.error(err || "Failed to update volunteer profile");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    setIsUpdating(true);
    try {
      await dispatch(
        updateVolunteer({
          id,
          data: { status: newStatus as any },
        }),
      ).unwrap();
      toast.success(`Volunteer status updated to ${newStatus}`);
      setSelectedVolunteer(null);
      dispatch(fetchVolunteers({}));
    } catch (err: any) {
      toast.error(err || "Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setIsDeleting(true);
    try {
      await dispatch(deleteVolunteer(id)).unwrap();
      toast.success(`${name} has been removed`);
      setSelectedVolunteer(null);
      dispatch(fetchVolunteers({}));
    } catch (err: any) {
      toast.error(err || "Failed to delete volunteer");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading && safeVolunteers.length === 0) {
    return (
      <DashboardShell title="Volunteers">
        <div className="text-center py-16 text-muted-foreground">
          <Loader2 className="size-8 mx-auto mb-3 animate-spin" />
          <p className="font-medium">Loading volunteers...</p>
        </div>
      </DashboardShell>
    );
  }

  const activeCount = safeVolunteers.filter(
    (v) => v.status === "active",
  ).length;
  const pendingCount = safeVolunteers.filter(
    (v) => v.status === "pending",
  ).length;
  const inactiveCount = safeVolunteers.filter(
    (v) => v.status === "inactive",
  ).length;

  return (
    <DashboardShell title="Volunteers">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Volunteers
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Manage all registered volunteers — {safeVolunteers.length} total.
          </p>
        </div>
        <Button size="sm" disabled>
          <UserPlus data-icon="inline-start" />
          Add Volunteer
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Active", count: activeCount, color: "text-brand-green" },
          { label: "Pending", count: pendingCount, color: "text-brand-orange" },
          {
            label: "Inactive",
            count: inactiveCount,
            color: "text-muted-foreground",
          },
        ].map(({ label, count, color }) => (
          <div
            key={label}
            className="bg-card border border-border rounded-xl p-4 text-center"
          >
            <p className={`font-heading font-bold text-2xl ${color}`}>
              {count}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 mb-5 text-sm text-destructive">
          <p className="font-medium">Unable to load volunteers</p>
          <p>{error}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => dispatch(fetchVolunteers({}))}
            >
              Retry
            </Button>
          </div>
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, city..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="size-4 text-muted-foreground mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Volunteer cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((volunteer) => {
          const statusCfg =
            statusConfig[volunteer.status as keyof typeof statusConfig];
          const eventsCount = volunteer.eventsJoined?.length || 0;
          return (
            <div
              key={volunteer._id}
              className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-10">
                    {volunteer.avatar && (
                      <AvatarImage src={volunteer.avatar} alt={volunteer.name || "Volunteer photo"} />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary font-bold">
                      {(volunteer.name && volunteer.name.charAt(0)) ||
                        volunteer.email?.charAt(0) ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground text-sm leading-snug">
                      {volunteer.name || volunteer.email || "Unknown"}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <MapPin className="size-3" />
                      {volunteer.city || "N/A"}
                    </div>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={`text-xs ${statusCfg.class}`}
                >
                  {statusCfg.label}
                </Badge>
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {volunteer.hoursContributed || 0}h
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="size-3.5" />
                  {eventsCount} events
                </span>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                {volunteer.skills?.slice(0, 3).map((skill) => (
                  <span
                    key={skill}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex gap-2 pt-3 border-t border-border">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs"
                  onClick={() => openVolunteer(volunteer)}
                >
                  View Details
                </Button>
                {volunteer.status === "pending" && (
                  <Button
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => handleStatusChange(volunteer._id, "active")}
                    disabled={isUpdating}
                  >
                    <CheckCircle2 data-icon="inline-start" />
                    Approve
                  </Button>
                )}
                {volunteer.status !== "pending" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="px-2"
                    onClick={() => handleDelete(volunteer._id, volunteer.name)}
                    disabled={isDeleting}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="size-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No volunteers found</p>
        </div>
      )}

      {/* Volunteer detail dialog */}
      <Dialog
        open={!!selectedVolunteer}
        onOpenChange={() => setSelectedVolunteer(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">
              Volunteer Details
            </DialogTitle>
          </DialogHeader>
          {selectedVolunteer && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-xl">
                <Avatar className="size-14">
                  {selectedVolunteer.avatar && (
                    <AvatarImage
                      src={selectedVolunteer.avatar}
                      alt={selectedVolunteer.name || "Volunteer photo"}
                    />
                  )}
                  <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">
                    {(selectedVolunteer.name &&
                      selectedVolunteer.name.charAt(0)) ||
                      selectedVolunteer.email?.charAt(0) ||
                      "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-heading font-bold text-foreground">
                    {selectedVolunteer.name ||
                      selectedVolunteer.email ||
                      "Unknown"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedVolunteer.city || "N/A"}
                  </p>
                  <Badge
                    variant="outline"
                    className={`text-xs mt-1 ${statusConfig[selectedVolunteer.status as keyof typeof statusConfig].class}`}
                  >
                    {
                      statusConfig[
                        selectedVolunteer.status as keyof typeof statusConfig
                      ].label
                    }
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="vol-name">Full Name</Label>
                  <Input
                    id="vol-name"
                    value={editForm.name}
                    onChange={(event) =>
                      setEditForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="vol-email">Email</Label>
                  <Input
                    id="vol-email"
                    value={selectedVolunteer.email || ""}
                    disabled
                    className="opacity-70"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="vol-phone">Phone</Label>
                  <Input
                    id="vol-phone"
                    value={editForm.phone}
                    onChange={(event) =>
                      setEditForm((current) => ({
                        ...current,
                        phone: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="vol-city">City</Label>
                  <Input
                    id="vol-city"
                    value={editForm.city}
                    onChange={(event) =>
                      setEditForm((current) => ({
                        ...current,
                        city: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Status</Label>
                  <Select
                    value={editForm.status}
                    onValueChange={(value) => {
                      if (value) {
                        setEditForm((current) => ({
                          ...current,
                          status: value,
                        }));
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Hours</p>
                    <p className="text-sm font-medium text-foreground">
                      {selectedVolunteer.hoursContributed || 0}h contributed
                    </p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Events</p>
                    <p className="text-sm font-medium text-foreground">
                      {selectedVolunteer.eventsJoined?.length || 0} joined
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vol-notes">Bio / Notes</Label>
                <textarea
                  id="vol-notes"
                  rows={3}
                  value={editForm.notes}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  className="flex min-h-[76px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {SKILLS.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleEditSkill(skill)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                        editSkills.includes(skill)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:border-primary/50"
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  size="sm"
                  onClick={handleSaveProfile}
                  disabled={isUpdating}
                >
                  {isUpdating && <Loader2 data-icon="inline-start" className="animate-spin" />}
                  <Edit data-icon="inline-start" />
                  Save Profile
                </Button>
                {selectedVolunteer.status === "pending" && (
                  <Button
                    className="flex-1"
                    size="sm"
                    onClick={() =>
                      handleStatusChange(selectedVolunteer._id, "active")
                    }
                    disabled={isUpdating}
                  >
                    {isUpdating && <Loader2 className="size-4 animate-spin" />}
                    <CheckCircle2 data-icon="inline-start" />
                    Approve
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
