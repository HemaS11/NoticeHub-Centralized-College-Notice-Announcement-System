/**
 * NoticeHub - Student Notice Board
 * Assigned Module: Ponnanna (Notice Feed & Consumer Experience Lead)
 * Shared UI Integration: Niranjan (UI/Layout Lead)
 * Theme: Warm Ivory (#F5EFE4), Mocha Brown (#6F4E37), Champagne Gold (#C9A66B), Pista Green (#A8BFA0)
 */

import {
  BellRing,
  BookOpen,
  Calendar,
  Filter,
  GraduationCap,
  Layers,
  Search,
} from 'lucide-react'
import { EmptyState, PageHeader } from '../../components/common'
import { useAuth } from '../../context/AuthContext'

export default function StudentDashboard() {
  const { profile, user } = useAuth()
  const studentName = profile?.full_name ?? (user?.user_metadata?.full_name as string) ?? 'Student'

  return (
    <section className="mx-auto max-w-7xl bg-warm-ivory px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* Header Banner */}
      <PageHeader
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pista bg-soft-sage px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mocha">
            <GraduationCap size={14} className="text-mocha" aria-hidden="true" />
            Student Notice Feed
          </span>
        }
        title={`Welcome back, ${studentName}`}
        subtitle="Browse verified announcements, exam timetables, fee circulars, and departmental updates."
      />

      {/* Filter & Search Bar Placeholder */}
      <div
        id="notice-board"
        className="mt-8 flex scroll-mt-20 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
      >
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 hidden items-center gap-1.5 text-xs font-semibold text-taupe sm:inline-flex">
            <Filter size={14} className="text-champagne" aria-hidden="true" />
            Filter:
          </span>
          <button
            type="button"
            className="rounded-xl bg-mocha px-4 py-2 text-xs font-semibold text-warm-ivory shadow-sm"
          >
            All Notices
          </button>
          <button
            type="button"
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe transition hover:border-mocha/40 hover:text-espresso"
          >
            Academics
          </button>
          <button
            type="button"
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe transition hover:border-mocha/40 hover:text-espresso"
          >
            Examinations
          </button>
          <button
            type="button"
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe transition hover:border-mocha/40 hover:text-espresso"
          >
            Placements
          </button>
          <button
            type="button"
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe transition hover:border-mocha/40 hover:text-espresso"
          >
            Events &amp; Sports
          </button>
        </div>

        {/* Search Input Placeholder */}
        <div className="relative w-full lg:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe"
            aria-hidden="true"
          />
          <input
            type="text"
            disabled
            placeholder="Search notices..."
            className="w-full rounded-xl border border-beige bg-soft-sage/40 py-2 pl-10 pr-4 text-xs text-espresso outline-none placeholder:text-taupe/60"
          />
        </div>
      </div>

      {/* Feed Placeholder (Ready for Ponnanna) */}
      <div id="notice-archive" className="mt-8 scroll-mt-20">
        <EmptyState
          icon={<BellRing size={26} aria-hidden="true" />}
          title="Student Notice Board is Live"
          description="This module is assigned to Ponnanna. As faculty publish notices to Supabase, they will automatically be queried here with category filters, PDF attachment downloads, and timestamp sorting."
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-3 text-xs text-taupe">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
              <BookOpen size={14} className="text-champagne" aria-hidden="true" />
              Query: <code className="text-mocha">status = &apos;published&apos;</code>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
              <Calendar size={14} className="text-pista" aria-hidden="true" />
              Sort: <code className="text-mocha">created_at DESC</code>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
              <Layers size={14} className="text-champagne" aria-hidden="true" />
              RLS: Student Read Policy Active
            </span>
          </div>
        </EmptyState>
      </div>
    </section>
  )
}
