/**
 * NoticeHub - Reusable Stat Card Component
 * Assigned Module: Niranjan (UI/Layout Lead)
 */

import type { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: string | number
  icon?: ReactNode
  description?: string
  iconClassName?: string
  className?: string
}

export default function StatCard({
  title,
  value,
  icon,
  description,
  iconClassName = 'text-mocha',
  className = '',
}: StatCardProps) {
  return (
    <div
      className={`rounded-2xl border border-beige bg-soft-sage/60 p-5 shadow-sm transition hover:border-mocha/30 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-taupe">
          {title}
        </span>
        {icon && (
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-warm-ivory shadow-xs ${iconClassName}`}
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 font-serif text-3xl font-bold text-espresso">{value}</p>
      {description && (
        <p className="mt-1 text-xs text-taupe">{description}</p>
      )}
    </div>
  )
}
