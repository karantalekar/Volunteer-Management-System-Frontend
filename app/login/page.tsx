'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { loginUser, clearError } from '@/lib/store/slices/authSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface LoginForm {
  email: string
  password: string
}

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { loading, error, isAuthenticated, user } = useAppSelector((s) => s.auth)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>()

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(user.role === 'admin' ? '/admin' : '/dashboard')
    }
  }, [isAuthenticated, user, router])

  useEffect(() => {
    return () => { dispatch(clearError()) }
  }, [dispatch])

  const onSubmit = async (data: LoginForm) => {
    const result = await dispatch(loginUser(data))
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col justify-between p-12 text-primary-foreground relative overflow-hidden">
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
            Welcome back, Change-maker!
          </h2>
          <p className="text-primary-foreground/80 leading-relaxed">
            Log in to access your volunteer dashboard, track your contributions, join events, and continue making a difference.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: '5,000+ Volunteers', desc: 'Active community' },
              { label: '200+ Events', desc: 'This year alone' },
              { label: '1.2L+ Hours', desc: 'Volunteered total' },
              { label: '50K+ Lives', desc: 'Positively impacted' },
            ].map(({ label, desc }) => (
              <div key={label} className="bg-white/10 rounded-xl p-4">
                <p className="font-heading font-bold">{label}</p>
                <p className="text-xs text-primary-foreground/70 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-primary-foreground/50">
          &copy; {new Date().getFullYear()} NayePankh Foundation. All rights reserved.
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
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
            <h1 className="font-heading text-2xl font-bold text-foreground">Sign In</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Enter your credentials to access your account
            </p>
          </div>

          {error && (
            <Alert className="mb-6 border-destructive/30 bg-destructive/5 text-destructive">
              <AlertCircle className="size-4" />
              <span className="text-sm ml-2">{error}</span>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                  })}
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="pl-9 pr-9"
                  aria-invalid={!!errors.password}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Min 6 characters' },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading && <Loader2 data-icon="inline-start" className="animate-spin" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-4 p-4 rounded-xl bg-muted/50 border border-border">
            <p className="text-xs font-medium text-muted-foreground mb-2">Demo Credentials</p>
            <div className="flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">Admin: <span className="font-mono text-foreground">admin@nayepankh.org / Admin@123</span></p>
              <p className="text-xs text-muted-foreground">Volunteer: <span className="font-mono text-foreground">volunteer@nayepankh.org / Vol@123</span></p>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-primary font-medium hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
