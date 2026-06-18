"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { registerUser, clearError } from "@/lib/store/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  User,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  role: "volunteer" | "admin";
}

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { loading, error, isAuthenticated, user } = useAppSelector(
    (s) => s.auth,
  );
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ defaultValues: { role: "volunteer" } });

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(user.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const onSubmit = async (data: RegisterForm) => {
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) {
      toast.success("Account created! Welcome to NayePankh.");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-2/5 bg-foreground flex-col justify-between p-12 text-background relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 right-10 size-64 rounded-full bg-white/5" />
          <div className="absolute bottom-10 left-10 size-48 rounded-full bg-white/5" />
        </div>
        <Link href="/" className="relative inline-flex w-fit items-center" aria-label="NayePankh Foundation home">
          <Image
            src="/App_Logo.png"
            alt="NayePankh Foundation"
            width={56}
            height={56}
            priority
            className="size-14 rounded-xl object-contain"
          />
        </Link>

        <div className="relative flex flex-col gap-6">
          <h2 className="font-heading text-4xl font-bold leading-tight text-balance">
            Join 5,000+ volunteers changing India
          </h2>
          {[
            "Free to join – no commitment required",
            "AI-powered event matching for your skills",
            "Earn verifiable certificates",
            "Track your social impact in real-time",
            "Connect with like-minded changemakers",
          ].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <CheckCircle2 className="size-5 text-brand-green shrink-0" />
              <span className="text-sm text-background/80">{item}</span>
            </div>
          ))}
        </div>

        <p className="relative text-xs text-background/40">
          &copy; {new Date().getFullYear()} NayePankh Foundation
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-background overflow-y-auto">
        <div className="w-full max-w-md py-8">
          <Link href="/" className="mb-8 inline-flex lg:hidden" aria-label="NayePankh Foundation home">
            <Image
              src="/App_Logo.png"
              alt="NayePankh Foundation"
              width={48}
              height={48}
              priority
              className="size-12 rounded-xl object-contain"
            />
          </Link>

          <div className="mb-8">
            <h1 className="font-heading text-2xl font-bold text-foreground">
              Create Account
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Start your volunteering journey today
            </p>
          </div>

          {error && (
            <Alert className="mb-6 border-destructive/30 bg-destructive/5 text-destructive">
              <AlertCircle className="size-4" />
              <span className="text-sm ml-2">{error}</span>
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            {/* Role selector */}
            <div className="flex flex-col gap-1.5">
              <Label>I want to join as</Label>
              <div className="grid grid-cols-2 gap-3">
                {(["volunteer", "admin"] as const).map((role) => (
                  <label
                    key={role}
                    className="flex items-center gap-2 p-3 rounded-xl border border-border cursor-pointer hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-colors"
                  >
                    <input
                      type="radio"
                      value={role}
                      className="sr-only"
                      {...register("role")}
                      defaultChecked={role === "volunteer"}
                    />
                    <div className="size-4 rounded-full border-2 border-border has-checked:border-primary" />
                    <span className="text-sm font-medium capitalize">
                      {role}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="name"
                  placeholder="Rahul Sharma"
                  className="pl-9"
                  aria-invalid={!!errors.name}
                  {...register("name", {
                    required: "Name is required",
                    minLength: { value: 2, message: "Min 2 characters" },
                  })}
                />
              </div>
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="pl-9"
                  aria-invalid={!!errors.email}
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: "Invalid email",
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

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
                    minLength: { value: 6, message: "Min 6 characters" },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Toggle password"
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
            {/* 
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
                    validate: (v) => v === password || "Passwords do not match",
                  })}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-destructive">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div> */}

            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading && (
                <Loader2 data-icon="inline-start" className="animate-spin" />
              )}
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-primary font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
