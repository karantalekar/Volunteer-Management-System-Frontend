'use client'

import { useEffect, useState } from 'react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Save, Loader2, Shield, Bell, Globe, Database, Key, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { useAppSelector } from '@/lib/store/hooks'

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://volunteer-information-management-system.onrender.com/api/v1'

const defaultGeneralSettings = {
  organizationName: 'NayePankh Foundation',
  contactEmail: 'contact@nayepankh.org',
  about:
    'NayePankh Foundation is a non-profit organization dedicated to empowering underprivileged communities through volunteer-driven programs in education, healthcare, and environment.',
  websiteUrl: 'https://nayepankh.org',
  phoneNumber: '+91 11 1234 5678',
}

export default function AdminSettingsPage() {
  const { token } = useAppSelector((state) => state.auth)
  const [saving, setSaving] = useState(false)
  const [loadingSettings, setLoadingSettings] = useState(true)
  const [showApiKey, setShowApiKey] = useState(false)
  const [generalSettings, setGeneralSettings] = useState(defaultGeneralSettings)

  useEffect(() => {
    const loadSettings = async () => {
      if (!token) {
        setLoadingSettings(false)
        return
      }

      try {
        setLoadingSettings(true)
        const response = await fetch(`${API_BASE}/settings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load settings')
        }

        if (data.data?.general) {
          setGeneralSettings({
            ...defaultGeneralSettings,
            ...data.data.general,
          })
        }
      } catch (error) {
        toast.error((error as Error).message || 'Unable to load settings')
      } finally {
        setLoadingSettings(false)
      }
    }

    loadSettings()
  }, [token])

  const updateGeneralField = (field: keyof typeof defaultGeneralSettings, value: string) => {
    setGeneralSettings((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSaveGeneral = async () => {
    if (!token) {
      toast.error('Please log in again to update settings')
      return
    }

    try {
      setSaving(true)
      const response = await fetch(`${API_BASE}/settings/general`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(generalSettings),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update general settings')
      }

      if (data.data?.general) {
        setGeneralSettings({
          ...defaultGeneralSettings,
          ...data.data.general,
        })
      }

      toast.success('General settings saved successfully!')
    } catch (error) {
      toast.error((error as Error).message || 'Failed to update general settings')
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async (section: string) => {
    if (section === 'General Settings') {
      await handleSaveGeneral()
      return
    }

    toast.info(`${section} settings are not connected yet`)
  }

  const sections = [
    {
      id: 'general',
      title: 'General Settings',
      icon: Globe,
      description: 'Basic organization and platform configuration.',
      fields: (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="org-name">Organization Name</Label>
              <Input
                id="org-name"
                value={generalSettings.organizationName}
                onChange={(event) => updateGeneralField('organizationName', event.target.value)}
                disabled={loadingSettings}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="org-email">Contact Email</Label>
              <Input
                id="org-email"
                type="email"
                value={generalSettings.contactEmail}
                onChange={(event) => updateGeneralField('contactEmail', event.target.value)}
                disabled={loadingSettings}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="org-desc">About</Label>
            <Textarea
              id="org-desc"
              rows={3}
              value={generalSettings.about}
              onChange={(event) => updateGeneralField('about', event.target.value)}
              disabled={loadingSettings}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="website">Website URL</Label>
              <Input
                id="website"
                value={generalSettings.websiteUrl}
                onChange={(event) => updateGeneralField('websiteUrl', event.target.value)}
                disabled={loadingSettings}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={generalSettings.phoneNumber}
                onChange={(event) => updateGeneralField('phoneNumber', event.target.value)}
                disabled={loadingSettings}
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'notifications',
      title: 'Notification Settings',
      icon: Bell,
      description: 'Configure email and push notification preferences.',
      fields: (
        <div className="flex flex-col gap-4">
          {[
            { id: 'notif-new-vol', label: 'New volunteer registration', desc: 'Email when a new volunteer signs up', defaultChecked: true },
            { id: 'notif-event', label: 'Event enrollment updates', desc: 'Notify when volunteers enroll/unenroll', defaultChecked: true },
            { id: 'notif-donation', label: 'Donation received', desc: 'Alert for every new donation', defaultChecked: true },
            { id: 'notif-weekly', label: 'Weekly summary report', desc: 'Weekly digest of key metrics', defaultChecked: false },
            { id: 'notif-milestone', label: 'Volunteer milestones', desc: 'When a volunteer hits an hours milestone', defaultChecked: true },
          ].map(({ id, label, desc, defaultChecked }) => (
            <div key={id} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <label className="relative inline-flex cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked={defaultChecked} />
                <div className="w-11 h-6 rounded-full bg-muted peer-checked:bg-primary transition-colors" />
                <div className="absolute left-1 top-1 size-4 rounded-full bg-white shadow transition-all peer-checked:translate-x-5" />
              </label>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'security',
      title: 'Security & API',
      icon: Shield,
      description: 'Manage authentication settings and API keys.',
      fields: (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="api-key">API Key</Label>
            <div className="relative">
              <Input
                id="api-key"
                type={showApiKey ? 'text' : 'password'}
                defaultValue="np_sk_live_abc123def456ghi789jkl012"
                readOnly
                className="pr-10 font-mono text-xs"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">Keep this secret. Regenerate if compromised.</p>
          </div>
          <Separator />
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-foreground">Password Policy</p>
            {[
              { id: 'strong-pw', label: 'Require strong passwords', desc: 'Min 8 chars, mixed case + numbers', defaultChecked: true },
              { id: 'two-fa', label: 'Two-factor authentication', desc: 'Require 2FA for admin accounts', defaultChecked: false },
              { id: 'session', label: 'Session timeout (1 hour)', desc: 'Auto-logout inactive sessions', defaultChecked: true },
            ].map(({ id, label, desc, defaultChecked }) => (
              <div key={id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <label className="relative inline-flex cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked={defaultChecked} />
                  <div className="w-11 h-6 rounded-full bg-muted peer-checked:bg-primary transition-colors" />
                  <div className="absolute left-1 top-1 size-4 rounded-full bg-white shadow transition-all peer-checked:translate-x-5" />
                </label>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'data',
      title: 'Data & Privacy',
      icon: Database,
      description: 'Data retention and privacy configuration.',
      fields: (
        <div className="flex flex-col gap-4">
          <div className="p-4 rounded-xl border border-border bg-muted/30">
            <div className="flex items-start gap-3">
              <Database className="size-5 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">Database Status</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="size-2 rounded-full bg-brand-green" />
                  <span className="text-xs text-brand-green font-medium">Connected & Healthy</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Last backup: 2 hours ago</p>
              </div>
            </div>
          </div>
          {[
            { id: 'analytics-consent', label: 'Analytics data collection', desc: 'Collect anonymized usage data', defaultChecked: true },
            { id: 'data-retention', label: 'Auto-delete inactive accounts', desc: 'Remove accounts inactive for 2+ years', defaultChecked: false },
            { id: 'export-data', label: 'Allow data export', desc: 'Let volunteers export their own data', defaultChecked: true },
          ].map(({ id, label, desc, defaultChecked }) => (
            <div key={id} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <label className="relative inline-flex cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked={defaultChecked} />
                <div className="w-11 h-6 rounded-full bg-muted peer-checked:bg-primary transition-colors" />
                <div className="absolute left-1 top-1 size-4 rounded-full bg-white shadow transition-all peer-checked:translate-x-5" />
              </label>
            </div>
          ))}
        </div>
      ),
    },
  ]

  return (
    <DashboardShell title="Settings">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-muted-foreground text-sm mt-1">Configure your platform preferences and admin settings.</p>
      </div>

      <div className="max-w-3xl flex flex-col gap-6">
        {sections.map(({ id, title, icon: Icon, description, fields }) => (
          <div key={id} className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="size-5 text-primary" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-foreground text-sm">{title}</p>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-[10px]">Configured</Badge>
            </div>
            <div className="p-6">
              {fields}
              <div className="mt-5 pt-4 border-t border-border">
                <Button size="sm" disabled={saving || (id === 'general' && loadingSettings)} onClick={() => handleSave(title)}>
                  {saving ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Save data-icon="inline-start" />}
                  {loadingSettings && id === 'general' ? 'Loading...' : saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  )
}
