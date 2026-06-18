"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { CheckCircle2, Eye, EyeOff, Heart, Lock } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/lib/store/hooks";
import { createVolunteer } from "@/lib/store/slices/volunteerSlice";

const SKILLS = [
  "Teaching",
  "Design",
  "Development",
  "Fundraising",
  "Healthcare",
  "Event Mgmt",
];

interface VolunteerRegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  city: string;
  availability: string;
  motivation: string;
}

export default function RegisterVolunteerPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillsError, setSkillsError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VolunteerRegisterForm>();

  const password = watch("password");

  const toggleSkill = (skill: string) => {
    setSkillsError("");
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  };

  const onSubmit = async (data: VolunteerRegisterForm) => {
    if (selectedSkills.length === 0) {
      setSkillsError("Please select at least one skill");
      toast.error("Please select at least one skill");
      return;
    }

    const result = await dispatch(
      createVolunteer({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        city: data.city,
        availability: data.availability,
        skills: selectedSkills,
        notes: data.motivation,
      }),
    );

    if (createVolunteer.fulfilled.match(result)) {
      toast.success("Volunteer registration submitted successfully");
      setSubmitted(true);
      setTimeout(() => router.push("/login"), 1500);
    } else {
      toast.error((result.payload as string) || "Registration failed");
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <div className="text-center max-w-md px-6">
            <div className="size-16 rounded-full bg-brand-green/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="size-8 text-brand-green" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Application Submitted!
            </h2>
            <p className="text-muted-foreground mb-6">
              Thank you for registering as a volunteer. Our team will review
              your application and reach out within 48 hours.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild>
                <Link href="/register">Create Account</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/events">Browse Events</Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16">
        <section className="bg-primary text-primary-foreground py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="font-heading text-4xl font-bold mb-3">
              Become a Volunteer
            </h1>
            <p className="text-primary-foreground/80 max-w-xl mx-auto">
              Share your skills, time, and passion to create lasting change in
              communities across India.
            </p>
          </div>
        </section>

        <section className="py-12 bg-background">
          <div className="max-w-2xl mx-auto px-4 sm:px-6">
            <div className="bg-card border border-border rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Heart className="size-5 text-primary fill-current" />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-foreground">
                    Volunteer Registration
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Fill in your details to get started
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col gap-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="Rahul Sharma"
                      aria-invalid={!!errors.name}
                      {...register("name", { required: "Required" })}
                    />
                    {errors.name && (
                      <p className="text-xs text-destructive">
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@email.com"
                      aria-invalid={!!errors.email}
                      {...register("email", { required: "Required" })}
                    />
                    {errors.email && (
                      <p className="text-xs text-destructive">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Min 6 characters"
                        className="pl-9 pr-9"
                        aria-invalid={!!errors.password}
                        {...register("password", {
                          required: "Password is required",
                          minLength: {
                            value: 6,
                            message: "Password must be at least 6 characters",
                          },
                        })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-destructive">
                        {errors.password.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="Repeat password"
                        className="pl-9"
                        aria-invalid={!!errors.confirmPassword}
                        {...register("confirmPassword", {
                          required: "Please confirm your password",
                          validate: (value) =>
                            value === password || "Passwords do not match",
                        })}
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-xs text-destructive">
                        {errors.confirmPassword.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      placeholder="+91 98765 43210"
                      aria-invalid={!!errors.phone}
                      {...register("phone", {
                        required: "Phone number is required",
                      })}
                    />
                    {errors.phone && (
                      <p className="text-xs text-destructive">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      placeholder="Delhi"
                      aria-invalid={!!errors.city}
                      {...register("city", { required: "Required" })}
                    />
                    {errors.city && (
                      <p className="text-xs text-destructive">
                        {errors.city.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="availability">Availability</Label>
                  <select
                    id="availability"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    aria-invalid={!!errors.availability}
                    {...register("availability", {
                      required: "Availability is required",
                    })}
                  >
                    <option value="">Select availability</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends</option>
                    <option value="Both">Both Weekdays & Weekends</option>
                    <option value="Remote only">Remote only</option>
                  </select>
                  {errors.availability && (
                    <p className="text-xs text-destructive">
                      {errors.availability.message}
                    </p>
                  )}
                </div>

                {/* Skills */}
                <div className="flex flex-col gap-2">
                  <Label>Skills & Expertise</Label>
                  <div className="flex flex-wrap gap-2">
                    {SKILLS.map((skill) => {
                      const isSelected = selectedSkills.includes(skill);

                      return (
                        <label
                          key={skill}
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-muted-foreground hover:border-primary/50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            value={skill}
                            checked={isSelected}
                            onChange={() => toggleSkill(skill)}
                            className="sr-only"
                          />
                          <span
                            className={`size-3 rounded-full border ${
                              isSelected
                                ? "border-primary-foreground bg-primary-foreground"
                                : "border-current"
                            }`}
                            aria-hidden="true"
                          />
                          {skill}
                        </label>
                      );
                    })}
                  </div>
                  {skillsError && (
                    <p className="text-xs text-destructive">{skillsError}</p>
                  )}
                  {selectedSkills.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {selectedSkills.length} skill(s) selected
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="motivation">
                    Why do you want to volunteer?
                  </Label>
                  <textarea
                    id="motivation"
                    rows={3}
                    placeholder="Tell us your motivation..."
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                    {...register("motivation", {
                      required: "Please share your motivation",
                    })}
                  />
                  {errors.motivation && (
                    <p className="text-xs text-destructive">
                      {errors.motivation.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
