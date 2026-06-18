'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { setCredentials } from '@/lib/store/slices/authSlice'
import { updateVolunteer } from '@/lib/store/slices/volunteerSlice'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Camera, Save, Loader2, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'

const SKILLS = ['Teaching', 'Design', 'Development', 'Fundraising', 'Healthcare', 'Event Mgmt']
const AI_SKILL_SUGGESTIONS = [
  'Communication',
  'Leadership',
  'Community Outreach',
  'Mentoring',
  'Social Media',
  'First Aid',
  'Data Entry',
  'Public Speaking',
]

interface ProfileForm {
  name: string
  email: string
  phone: string
  city: string
  bio: string
}

export default function ProfilePage() {
  const dispatch = useAppDispatch()
  const { user, token } = useAppSelector((s) => s.auth)
  const [mounted, setMounted] = useState(false)
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    [],
  )
  const [customSkill, setCustomSkill] = useState('')
  const [suggestingSkills, setSuggestingSkills] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, reset, getValues, formState: { errors } } = useForm<ProfileForm>({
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
    setSelectedSkills(user?.skills?.length ? user.skills : [])
    setAvatarPreview(user?.avatar || '')
  }, [mounted, reset, user])

  const toggleSkill = (skill: string) => {
    setSelectedSkills((p) => p.includes(skill) ? p.filter((s) => s !== skill) : [...p, skill])
  }

  const addSkill = (skill: string) => {
    const normalized = skill.trim()
    if (!normalized) return

    setSelectedSkills((previous) => {
      const exists = previous.some((item) => item.toLowerCase() === normalized.toLowerCase())
      return exists ? previous : [...previous, normalized]
    })
    setCustomSkill('')
  }

  const removeSkill = (skill: string) => {
    setSelectedSkills((previous) => previous.filter((item) => item !== skill))
  }

  const suggestSkills = () => {
    setSuggestingSkills(true)

    const values = getValues()
    const profileText = `${values.bio} ${values.city} ${selectedSkills.join(' ')}`.toLowerCase()
    const suggestions = new Set<string>()

    if (/teach|student|education|school|mentor|workshop/.test(profileText)) suggestions.add('Teaching')
    if (/design|poster|creative|visual|social/.test(profileText)) suggestions.add('Design')
    if (/code|web|data|tech|computer|digital/.test(profileText)) suggestions.add('Development')
    if (/fund|donation|campaign|sponsor/.test(profileText)) suggestions.add('Fundraising')
    if (/health|medical|blood|first aid|clinic/.test(profileText)) suggestions.add('Healthcare')
    if (/event|manage|organize|coordination|logistics/.test(profileText)) suggestions.add('Event Mgmt')

    AI_SKILL_SUGGESTIONS.forEach((skill) => {
      if (suggestions.size < 4) suggestions.add(skill)
    })

    const nextSkills = Array.from(suggestions).filter(
      (skill) => !selectedSkills.some((item) => item.toLowerCase() === skill.toLowerCase()),
    )

    setSelectedSkills((previous) => [...previous, ...nextSkills.slice(0, 4)])
    setSuggestingSkills(false)

    if (nextSkills.length) {
      toast.success('Skill suggestions added')
    } else {
      toast.info('Your skills already include the best suggestions')
    }
  }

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

  const onSubmit = async (data: ProfileForm) => {
    if (!user?._id || !token) {
      toast.error('Please log in again to update your profile')
      return
    }

    try {
      setSaving(true)
      const result = await dispatch(
        updateVolunteer({
          id: user._id,
          data: {
            name: data.name,
            phone: data.phone,
            city: data.city,
            notes: data.bio,
            skills: selectedSkills,
            avatar: avatarPreview,
          },
        }),
      ).unwrap()
      const updated = result.data || result

      dispatch(
        setCredentials({
          token,
          user: {
            ...user,
            name: updated.name,
            phone: updated.phone,
            city: updated.city,
            skills: updated.skills,
            notes: updated.notes,
            avatar: updated.avatar,
          },
        }),
      )
      toast.success('Profile updated successfully!')
    } catch (error) {
      toast.error((error as string) || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardShell title="Profile">
      <div className="max-w-2xl">
        <div className="mb-6">
          <h2 className="font-heading text-xl font-bold text-foreground">My Profile</h2>
          <p className="text-muted-foreground text-sm mt-1">Manage your personal information and skills</p>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-8 p-4 bg-card border border-border rounded-xl">
          <div className="relative">
            <Avatar className="size-16">
              {mounted && avatarPreview && <AvatarImage src={avatarPreview} alt={user?.name || 'Profile photo'} />}
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {mounted ? user?.name?.charAt(0).toUpperCase() || 'U' : 'U'}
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
            <p className="font-semibold text-foreground">{mounted ? user?.name || 'User' : 'User'}</p>
            <p className="text-sm text-muted-foreground">{mounted ? user?.email || '' : ''}</p>
            <Badge variant="secondary" className="mt-1 capitalize text-xs">{mounted ? user?.role || 'volunteer' : 'volunteer'}</Badge>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 bg-card border border-border rounded-xl p-6">
          <h3 className="font-heading font-semibold text-foreground">Personal Information</h3>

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
            <textarea id="bio" rows={3} placeholder="Tell us about yourself and your volunteering passion..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              {...register('bio')} />
          </div>

          {/* Skills */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Label>Skills</Label>
              <Button type="button" variant="outline" size="sm" onClick={suggestSkills} disabled={suggestingSkills}>
                {suggestingSkills ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Sparkles data-icon="inline-start" />}
                Suggest Skills
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((skill) => (
                <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    selectedSkills.includes(skill)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                  }`}>
                  {skill}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                value={customSkill}
                onChange={(event) => setCustomSkill(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    addSkill(customSkill)
                  }
                }}
                placeholder="Add a skill manually"
              />
              <Button type="button" variant="outline" onClick={() => addSkill(customSkill)}>
                Add Skill
              </Button>
            </div>
            {selectedSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedSkills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1 pr-1">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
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
