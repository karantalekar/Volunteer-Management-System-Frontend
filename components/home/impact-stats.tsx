'use client'

import { useEffect, useRef, useState } from 'react'

const stats = [
  { value: 5000, suffix: '+', label: 'Volunteers Registered', color: 'text-primary' },
  { value: 200, suffix: '+', label: 'Events Completed', color: 'text-brand-green' },
  { value: 120000, suffix: '+', label: 'Hours Contributed', color: 'text-brand-orange' },
  { value: 50000, suffix: '+', label: 'Lives Impacted', color: 'text-primary' },
]

function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime: number | null = null
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, start])
  return count
}

function StatCard({ value, suffix, label, color }: (typeof stats)[0]) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const count = useCountUp(value, 2000, visible)

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.3 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const display = value >= 1000 ? `${(count / 1000).toFixed(count >= value ? 1 : 0)}K` : count.toLocaleString()

  return (
    <div ref={ref} className="text-center p-5 rounded-xl transition-colors hover:bg-background">
      <p className={`font-heading text-4xl md:text-5xl font-bold ${color}`}>
        {display}{suffix}
      </p>
      <p className="mt-2 text-muted-foreground font-medium">{label}</p>
    </div>
  )
}

export function ImpactStats() {
  return (
    <section className="py-10 bg-muted/50 border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-border">
          {stats.map((s) => <StatCard key={s.label} {...s} />)}
        </div>
      </div>
    </section>
  )
}
