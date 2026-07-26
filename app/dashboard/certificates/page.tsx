'use client'

import { useEffect, useMemo, useState } from 'react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Award, Download, Eye, Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks'
import { Event, fetchEvents } from '@/lib/store/slices/eventSlice'

const EVENT_HOURS = 4
const CERTIFICATE_LOGO_SRC = '/App_Logo.png'

const categoryColors: Record<string, { bg: string; text: string; border: string; bar: string }> = {
  Healthcare: { bg: 'bg-primary/5', text: 'text-primary', border: 'border-primary/20', bar: 'bg-primary' },
  Education: { bg: 'bg-brand-orange/5', text: 'text-brand-orange', border: 'border-brand-orange/20', bar: 'bg-brand-orange' },
  Environment: { bg: 'bg-brand-green/5', text: 'text-brand-green', border: 'border-brand-green/20', bar: 'bg-brand-green' },
  Social: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', bar: 'bg-violet-500' },
  Fundraising: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', bar: 'bg-rose-500' },
}

interface Certificate {
  id: string
  eventName: string
  issueDate: string
  hours: number
  category: string
  certificateId: string
  description: string
  volunteerName: string
}

const getEnrollmentId = (entry: NonNullable<Event['enrolledVolunteers']>[number]) => {
  if (typeof entry === 'string') return entry
  return entry?._id || entry?.id || ''
}

const isVolunteerEnrolled = (event: Event, volunteerId?: string) => {
  if (!volunteerId || !Array.isArray(event.enrolledVolunteers)) return false
  return event.enrolledVolunteers.some((entry) => getEnrollmentId(entry) === volunteerId)
}

const buildCertificateId = (event: Event) => {
  const categoryCode = event.category.slice(0, 2).toUpperCase()
  const year = new Date(event.date).getFullYear()
  return `NP-${year}-${categoryCode}-${event._id.slice(-5).toUpperCase()}`
}

const drawRoundedRectPath = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  const safeRadius = Math.min(radius, width / 2, height / 2)

  context.beginPath()
  context.moveTo(x + safeRadius, y)
  context.lineTo(x + width - safeRadius, y)
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius)
  context.lineTo(x + width, y + height - safeRadius)
  context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height)
  context.lineTo(x + safeRadius, y + height)
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius)
  context.lineTo(x, y + safeRadius)
  context.quadraticCurveTo(x, y, x + safeRadius, y)
  context.closePath()
}

const loadImageAsDataUrl = async (src: string, radius = 0) => {
  const response = await fetch(src)
  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = objectUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth || image.width
    canvas.height = image.naturalHeight || image.height
    const context = canvas.getContext('2d')

    if (!context) return null

    if (radius > 0) {
      drawRoundedRectPath(context, 0, 0, canvas.width, canvas.height, radius)
      context.clip()
    }

    context.drawImage(image, 0, 0)
    return canvas.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function CertificatePreview({ cert }: { cert: Certificate }) {
  const colors = categoryColors[cert.category] || { bg: 'bg-muted', text: 'text-foreground', border: 'border-border', bar: 'bg-primary' }

  return (
    <div className={`relative overflow-hidden border-2 rounded-2xl p-8 ${colors.bg} ${colors.border}`}>
      <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-primary via-brand-orange to-brand-green" />
      <div className="flex items-start justify-between mb-6">
        <img src={CERTIFICATE_LOGO_SRC} alt="Helping Hands Foundation" className="h-20 w-20 rounded-2xl object-cover shadow-sm" />
        <Award className="size-10 text-brand-orange opacity-90" />
      </div>

      <div className="text-center my-4">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Certificate of Appreciation</p>
        <p className="text-sm text-muted-foreground mb-1">This is to certify that</p>
        <p className="font-heading font-bold text-2xl text-foreground my-2">{cert.volunteerName}</p>
        <p className="text-sm text-muted-foreground mb-3">has successfully volunteered at</p>
        <p className={`font-heading font-bold text-xl ${colors.text}`}>{cert.eventName}</p>
        <p className="text-sm text-muted-foreground mt-2">
          contributing <span className="font-semibold text-foreground">{cert.hours} hours</span> of dedicated service
        </p>
      </div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-current/10">
        <div>
          <p className="text-xs text-muted-foreground">Issue Date</p>
          <p className="text-xs font-medium text-foreground">
            {new Date(cert.issueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Certificate ID</p>
          <p className="text-xs font-mono font-medium text-foreground">{cert.certificateId}</p>
        </div>
      </div>
    </div>
  )
}

export default function CertificatesPage() {
  const dispatch = useAppDispatch()
  const { events, loading, error } = useAppSelector((state) => state.events)
  const { user, isAuthenticated } = useAppSelector((state) => state.auth)
  const [mounted, setMounted] = useState(false)
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null)
  const userVolunteerId = user?._id || (user as { id?: string } | null)?.id

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && isAuthenticated) {
      dispatch(fetchEvents({}))
    }
  }, [dispatch, isAuthenticated, mounted])

  const certificates = useMemo<Certificate[]>(() => {
    return events
      .filter((event) => event.status === 'completed' && isVolunteerEnrolled(event, userVolunteerId))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map((event) => ({
        id: event._id,
        eventName: event.name,
        issueDate: event.endDate || event.date,
        hours: EVENT_HOURS,
        category: event.category,
        certificateId: buildCertificateId(event),
        description: `Awarded for completing volunteer service at ${event.name} in ${event.location}.`,
        volunteerName: user?.name || 'Volunteer',
      }))
  }, [events, user?.name, userVolunteerId])

  const handleDownload = async (cert: Certificate) => {
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
      const logoDataUrl = await loadImageAsDataUrl(CERTIFICATE_LOGO_SRC, 120)

      doc.setFillColor(255, 253, 247)
      doc.rect(0, 0, 842, 595, 'F')

      doc.setDrawColor(196, 148, 34)
      doc.setLineWidth(5)
      doc.rect(28, 28, 786, 539)

      doc.setDrawColor(7, 49, 95)
      doc.setLineWidth(1.5)
      doc.rect(42, 42, 758, 511)

      doc.setFillColor(7, 49, 95)
      doc.rect(58, 74, 86, 3, 'F')
      doc.setFillColor(196, 148, 34)
      doc.rect(698, 74, 86, 3, 'F')

      if (logoDataUrl) {
        doc.addImage(logoDataUrl, 'PNG', 350, 50, 142, 142)
      }

      doc.setTextColor(196, 148, 34)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(13)
      doc.text('HELPING HANDS FOUNDATION', 421, 205, { align: 'center' })

      doc.setTextColor(7, 49, 95)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(36)
      doc.text('Certificate of Appreciation', 421, 250, { align: 'center' })

      doc.setDrawColor(196, 148, 34)
      doc.setLineWidth(1)
      doc.line(255, 266, 587, 266)

      doc.setTextColor(76, 86, 106)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(14)
      doc.text('This is to certify that', 421, 306, { align: 'center' })

      doc.setTextColor(7, 49, 95)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(30)
      doc.text(cert.volunteerName, 421, 352, { align: 'center' })

      doc.setTextColor(76, 86, 106)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(14)
      doc.text('has successfully volunteered at', 421, 390, { align: 'center' })

      doc.setTextColor(196, 148, 34)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)
      doc.text(cert.eventName, 421, 425, { align: 'center', maxWidth: 620 })

      doc.setTextColor(76, 86, 106)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(13)
      doc.text(`Contributed ${cert.hours} hours of dedicated service`, 421, 460, { align: 'center' })

      doc.setDrawColor(7, 49, 95)
      doc.line(110, 505, 300, 505)
      doc.line(542, 505, 732, 505)

      doc.setTextColor(7, 49, 95)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text('Issue Date', 110, 523)
      doc.text('Certificate ID', 542, 523)

      doc.setTextColor(76, 86, 106)
      doc.setFont('helvetica', 'normal')
      doc.text(new Date(cert.issueDate).toLocaleDateString('en-IN'), 110, 540)
      doc.text(cert.certificateId, 542, 540)

      doc.save(`${cert.certificateId}.pdf`)
      toast.success('Certificate downloaded')
    } catch {
      toast.error('Unable to download certificate')
    }
  }

  if (!mounted) {
    return (
      <DashboardShell title="Certificates">
        <div className="text-center py-16 text-muted-foreground">
          <Award className="size-12 mx-auto mb-3 opacity-30 animate-pulse" />
          <p className="font-medium">Loading certificates...</p>
        </div>
      </DashboardShell>
    )
  }

  if (!isAuthenticated) {
    return (
      <DashboardShell title="Certificates">
        <div className="text-center py-16 text-muted-foreground">
          <AlertCircle className="size-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Please log in to view certificates</p>
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title="Certificates">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold text-foreground">My Certificates</h2>
        <p className="text-muted-foreground text-sm mt-1">Certificates are available after an enrolled event is completed.</p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="font-heading font-bold text-3xl text-foreground">{loading ? '...' : certificates.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Certificates Earned</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="font-heading font-bold text-3xl text-foreground">
            {loading ? '...' : certificates.reduce((sum, cert) => sum + cert.hours, 0)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Hours Certified</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="font-heading font-bold text-3xl text-foreground">
            {loading ? '...' : new Set(certificates.map((cert) => cert.category)).size}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Categories</p>
        </div>
      </div>

      {certificates.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground bg-card border border-border rounded-xl">
          <Award className="size-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No certificates yet</p>
          <p className="text-sm mt-1">Join events and certificates will appear after those events are completed.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {certificates.map((cert) => {
            const colors = categoryColors[cert.category] || { bg: 'bg-muted', text: 'text-foreground', border: 'border-border', bar: 'bg-primary' }
            return (
              <div key={cert.id} className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 transition-colors">
                <div className={`h-1.5 ${colors.bar}`} />

                <div className="p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Badge variant="outline" className={`text-xs mb-2 ${colors.text} ${colors.border}`}>
                        {cert.category}
                      </Badge>
                      <h3 className="font-heading font-semibold text-foreground leading-snug">{cert.eventName}</h3>
                    </div>
                    <Award className="size-8 text-brand-orange shrink-0 mt-1" />
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{cert.description}</p>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3.5" />
                      {new Date(cert.issueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5" />
                      {cert.hours}h
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="size-3.5 text-brand-green" />
                      Verified
                    </span>
                  </div>

                  <p className="text-xs font-mono text-muted-foreground">{cert.certificateId}</p>

                  <div className="flex gap-2 pt-1 border-t border-border">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs"
                      onClick={() => setPreviewCert(cert)}
                    >
                      <Eye data-icon="inline-start" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => handleDownload(cert)}
                    >
                      <Download data-icon="inline-start" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Dialog open={!!previewCert} onOpenChange={() => setPreviewCert(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">Certificate Preview</DialogTitle>
          </DialogHeader>
          {previewCert && (
            <div className="flex flex-col gap-4">
              <CertificatePreview cert={previewCert} />
              <Button className="w-full" onClick={() => handleDownload(previewCert)}>
                <Download data-icon="inline-start" />
                Download PDF
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  )
}
