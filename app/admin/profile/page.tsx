'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Camera, Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'

import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { setCredentials } from '@/lib/store/slices/authSlice'
import { API_BASE_URL } from '@/lib/api'

interface AdminProfileForm {
  name: string
  email: string
  phone: string
  city: string
  bio: string
}

export default function AdminProfilePage() {
  const dispatch = useAppDispatch()
  const { user, token } = useAppSelector((s) => s.auth)
  const [mounted, setMounted] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AdminProfileForm>({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.city || '',
      bio: user?.notes || '',
    },
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    reset({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.city || '',
      bio: user?.notes || '',
    })
    setAvatarPreview(user?.avatar || '')
  }, [mounted, reset, user])

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      return
    }

    if (file.size > 1024 * 1024) {
      toast.error('Please choose an image under 1 MB')
      return
    }

    const reader = new FileReader()
    reader.onload = () => setAvatarPreview(String(reader.result || ''))
    reader.onerror = () => toast.error('Unable to read image')
    reader.readAsDataURL(file)
  }

  const onSubmit = async (data: AdminProfileForm) => {
    if (!user || !token) {
      toast.error('Please log in again to update your profile')
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          city: data.city,
          notes: data.bio,
          avatar: avatarPreview,
        }),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result?.message || 'Failed to update profile')
      }

      dispatch(
        setCredentials({
          token,
          user: result.user || {
            ...user,
            name: data.name,
            phone: data.phone,
            city: data.city,
            notes: data.bio,
            avatar: avatarPreview,
          },
        }),
      )

      toast.success('Profile updated successfully!')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update profile',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardShell title="Admin Profile">
      <div className="max-w-2xl">
        <div className="mb-6">
          <h2 className="font-heading text-xl font-bold text-foreground">Admin Profile</h2>
          <p className="text-muted-foreground text-sm mt-1">Manage your account information and profile photo.</p>
        </div>

        <div className="flex items-center gap-4 mb-8 p-4 bg-card border border-border rounded-xl">
          <div className="relative">
            <Avatar className="size-16">
              {mounted && avatarPreview && <AvatarImage src={avatarPreview} alt={user?.name || 'Profile photo'} />}
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {mounted ? user?.name?.charAt(0).toUpperCase() || 'A' : 'A'}
              </AvatarFallback>
            </Avatar>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handlePhotoChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 size-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center border-2 border-background"
              aria-label="Change profile photo"
            >
              <Camera className="size-3" />
            </button>
          </div>
          <div>
            <p className="font-semibold text-foreground">{mounted ? user?.name || 'Admin' : 'Admin'}</p>
            <p className="text-sm text-muted-foreground">{mounted ? user?.email || '' : ''}</p>
            <Badge variant="secondary" className="mt-1 capitalize text-xs">{mounted ? user?.role || 'admin' : 'admin'}</Badge>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 bg-card border border-border rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground">Account Information</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" {...register('name', { required: 'Required' })} aria-invalid={!!errors.name} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} disabled className="opacity-60" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" placeholder="+91 98765 43210" {...register('phone')} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" placeholder="Delhi" {...register('city')} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bio">Bio</Label>
            <textarea
              id="bio"
              rows={3}
              placeholder="Add a short note about your admin role..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              {...register('bio')}
            />
          </div>

          <Button type="submit" disabled={saving} className="w-fit">
            {saving ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Save data-icon="inline-start" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </div>
    </DashboardShell>
  )
}
