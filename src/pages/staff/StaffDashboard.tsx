/**
 * NoticeHub - Staff / Faculty Dashboard
 * Assigned Module: Shivani (Notice Creation & Management Lead)
 * Theme: Warm Ivory (#F5EFE4), Mocha Brown (#6F4E37), Champagne Gold (#C9A66B), Pista Green (#A8BFA0)
 */

import {
  Archive,
  BarChart3,
  Clock,
  FileCheck,
  FileEdit,
  Megaphone,
  Paperclip,
  Plus,
  Shield,
  UploadCloud,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function StaffDashboard() {
  const { profile, user } = useAuth()
  const staffName = profile?.full_name ?? (user?.user_metadata?.full_name as string) ?? 'Faculty Member'

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 bg-warm-ivory">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end border-b border-beige pb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-soft-sage px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mocha">
              <Shield size={12} className="text-champagne" />
              Faculty &amp; Staff Portal
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
            Welcome, {staffName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-taupe">
            Publish, edit, and broadcast college circulars, timetable updates, and departmental notices.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-mocha px-5 py-3 text-sm font-semibold text-warm-ivory shadow-md transition hover:bg-mocha-dark focus:outline-none focus:ring-4 focus:ring-pista/40"
            title="Create new announcement"
          >
            <Plus size={18} aria-hidden="true" className="text-champagne" />
            <span>Create Notice</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-beige bg-soft-sage/60 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-taupe">
              Published Notices
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warm-ivory text-pista shadow-sm">
              <FileCheck size={16} />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-espresso font-serif">0</p>
          <p className="mt-1 text-xs text-taupe">Live for student viewing</p>
        </div>

        <div className="rounded-2xl border border-beige bg-soft-sage/60 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-taupe">
              Draft Notices
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warm-ivory text-champagne shadow-sm">
              <FileEdit size={16} />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-espresso font-serif">0</p>
          <p className="mt-1 text-xs text-taupe">In-progress circulars</p>
        </div>

        <div className="rounded-2xl border border-beige bg-soft-sage/60 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-taupe">
              Archived
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warm-ivory text-taupe shadow-sm">
              <Archive size={16} />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-espresso font-serif">0</p>
          <p className="mt-1 text-xs text-taupe">Past semester circulars</p>
        </div>

        <div className="rounded-2xl border border-beige bg-soft-sage/60 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-taupe">
              Attachments Uploaded
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warm-ivory text-champagne shadow-sm">
              <Paperclip size={16} />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-espresso font-serif">0</p>
          <p className="mt-1 text-xs text-taupe">PDFs and images</p>
        </div>
      </div>

      {/* Main Workspace Placeholder (Ready for Shivani) */}
      <div className="mt-8 rounded-3xl border-2 border-dashed border-beige bg-soft-sage/30 p-10 text-center sm:p-16">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warm-ivory text-champagne shadow-sm">
          <Megaphone size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-serif text-xl font-bold text-espresso">
          Staff Notice Management Console
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-taupe">
          This module is assigned to <strong>Shivani</strong>. The authentication layer, Supabase client,
          and Row-Level Security (RLS) policies are active and ready for the notice creation form and
          management table.
        </p>

        <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-3 text-xs text-taupe">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
            <UploadCloud size={14} className="text-champagne" />
            Storage Bucket: <code className="text-mocha">notice-attachments</code>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
            <Clock size={14} className="text-pista" />
            RLS Status: Staff Write Enabled
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
            <BarChart3 size={14} className="text-champagne" />
            Table: <code className="text-mocha">public.notices</code>
          </span>
        </div>
      </div>
    </section>
  )
}
