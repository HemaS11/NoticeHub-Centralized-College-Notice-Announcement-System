/**
 * NoticeHub - Student Notice Board
 * Assigned Module: Ponnanna (Notice Feed & Consumer Experience Lead)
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
import { useAuth } from '../../context/AuthContext'

export default function StudentDashboard() {
  const { profile, user } = useAuth()
  const studentName = profile?.full_name ?? (user?.user_metadata?.full_name as string) ?? 'Student'

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 bg-warm-ivory">
      {/* Header Banner */}
      <div className="border-b border-beige pb-8">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pista bg-soft-sage px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mocha">
            <GraduationCap size={14} className="text-mocha" />
            Student Notice Feed
          </span>
        </div>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
          Welcome back, {studentName}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-taupe">
          Browse verified announcements, exam timetables, fee circulars, and departmental updates.
        </p>
      </div>

      {/* Filter & Search Bar Placeholder */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-taupe mr-1">
            <Filter size={14} className="text-champagne" />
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
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe hover:text-espresso hover:border-mocha/40 transition"
          >
            Academics
          </button>
          <button
            type="button"
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe hover:text-espresso hover:border-mocha/40 transition"
          >
            Examinations
          </button>
          <button
            type="button"
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe hover:text-espresso hover:border-mocha/40 transition"
          >
            Placements
          </button>
          <button
            type="button"
            className="rounded-xl border border-beige bg-warm-ivory px-4 py-2 text-xs font-medium text-taupe hover:text-espresso hover:border-mocha/40 transition"
          >
            Events &amp; Sports
          </button>
        </div>

        {/* Search Input Placeholder */}
        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe"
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
      <div className="mt-8 rounded-3xl border-2 border-dashed border-beige bg-soft-sage/30 p-10 text-center sm:p-16">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warm-ivory text-champagne shadow-sm">
          <BellRing size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-serif text-xl font-bold text-espresso">
          Student Notice Board is Live
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-taupe">
          This module is assigned to <strong>Ponnanna</strong>. As faculty publish notices to Supabase,
          they will automatically be queried here with category filters, PDF attachment downloads, and
          timestamp sorting.
        </p>

        <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-3 text-xs text-taupe">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
            <BookOpen size={14} className="text-champagne" />
            Query: <code className="text-mocha">status = &apos;published&apos;</code>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
            <Calendar size={14} className="text-pista" />
            Sort: <code className="text-mocha">created_at DESC</code>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
            <Layers size={14} className="text-champagne" />
            RLS: Student Read Policy Active
          </span>
        </div>
      </div>
    </section>
  )
}
