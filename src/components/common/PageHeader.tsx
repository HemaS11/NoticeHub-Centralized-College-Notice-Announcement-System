/**
 * NoticeHub - Reusable Page Header Component
 * Assigned Module: Niranjan (UI/Layout Lead)
 */

import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export interface BreadcrumbItem {
  label: string
  to?: string
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  badge?: ReactNode
  breadcrumbs?: BreadcrumbItem[]
  actions?: ReactNode
  className?: string
}

export default function PageHeader({
  title,
  subtitle,
  badge,
  breadcrumbs,
  actions,
  className = '',
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col justify-between gap-5 border-b border-beige pb-7 sm:flex-row sm:items-end ${className}`}
    >
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-taupe">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1
                return (
                  <li key={crumb.label} className="inline-flex items-center gap-1.5">
                    {index > 0 && (
                      <ChevronRight size={13} className="text-taupe/70" aria-hidden="true" />
                    )}
                    {crumb.to && !isLast ? (
                      <Link
                        to={crumb.to}
                        className="font-medium transition hover:text-mocha focus:outline-none focus:underline"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={isLast ? 'font-semibold text-espresso' : 'font-medium'}
                        aria-current={isLast ? 'page' : undefined}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
        )}

        {badge && <div className="flex items-center gap-2">{badge}</div>}

        <h1 className="mt-3 font-serif text-2xl font-bold tracking-tight text-espresso sm:text-3xl lg:text-4xl">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-taupe">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  )
}
