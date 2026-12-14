/**
 * NoticeHub - Reusable Empty State Component
 * Assigned Module: Niranjan (UI/Layout Lead)
 */

import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
  children?: ReactNode
  className?: string
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  children,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-3xl border-2 border-dashed border-beige bg-soft-sage/30 p-8 text-center sm:p-12 ${className}`}
    >
      {icon && (
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warm-ivory text-champagne shadow-sm">
          {icon}
        </span>
      )}
      <h2 className="mt-4 font-serif text-xl font-bold text-espresso">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-taupe">
        {description}
      </p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
