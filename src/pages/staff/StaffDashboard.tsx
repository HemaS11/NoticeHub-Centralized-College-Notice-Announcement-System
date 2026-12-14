/**
 * NoticeHub - Staff / Faculty Dashboard
 * Assigned Module: Shivani (Notice Creation & Management Lead)
 * Shared UI Integration: Niranjan (UI/Layout Lead)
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
import { EmptyState, PageHeader, StatCard } from '../../components/common'
import { useAuth } from '../../context/AuthContext'

export default function StaffDashboard() {
  const { profile, user } = useAuth()
  const staffName = profile?.full_name ?? (user?.user_metadata?.full_name as string) ?? 'Faculty Member'

  return (
    <section className="mx-auto max-w-7xl bg-warm-ivory px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* Header Banner */}
      <PageHeader
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-soft-sage px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mocha">
            <Shield size={12} className="text-champagne" aria-hidden="true" />
            Faculty &amp; Staff Portal
          </span>
        }
        title={`Welcome, ${staffName}`}
        subtitle="Publish, edit, and broadcast college circulars, timetable updates, and departmental notices."
        actions={
          <button
            id="create-notice"
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-mocha px-5 py-3 text-sm font-semibold text-warm-ivory shadow-md transition hover:bg-mocha-dark focus:outline-none focus:ring-4 focus:ring-pista/40"
            title="Create new announcement"
          >
            <Plus size={18} aria-hidden="true" className="text-champagne" />
            <span>Create Notice</span>
          </button>
        }
      />

      {/* Summary Stat Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        <StatCard
          title="Published Notices"
          value={0}
          description="Live for student viewing"
          icon={<FileCheck size={16} aria-hidden="true" />}
          iconClassName="text-pista"
        />
        <StatCard
          title="Draft Notices"
          value={0}
          description="In-progress circulars"
          icon={<FileEdit size={16} aria-hidden="true" />}
          iconClassName="text-champagne"
        />
        <StatCard
          title="Archived"
          value={0}
          description="Past semester circulars"
          icon={<Archive size={16} aria-hidden="true" />}
          iconClassName="text-taupe"
        />
        <StatCard
          title="Attachments Uploaded"
          value={0}
          description="PDFs and images"
          icon={<Paperclip size={16} aria-hidden="true" />}
          iconClassName="text-champagne"
        />
      </div>

      {/* Main Workspace Placeholder (Ready for Shivani) */}
      <div id="manage-notices" className="mt-8 scroll-mt-20">
        <EmptyState
          icon={<Megaphone size={26} aria-hidden="true" />}
          title="Staff Notice Management Console"
          description="This module is assigned to Shivani. The authentication layer, Supabase client, and Row-Level Security (RLS) policies are active and ready for the notice creation form and management table."
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-3 text-xs text-taupe">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
              <UploadCloud size={14} className="text-champagne" aria-hidden="true" />
              Storage Bucket: <code className="text-mocha">notice-attachments</code>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
              <Clock size={14} className="text-pista" aria-hidden="true" />
              RLS Status: Staff Write Enabled
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-warm-ivory px-3 py-1.5 font-medium text-espresso">
              <BarChart3 size={14} className="text-champagne" aria-hidden="true" />
              Table: <code className="text-mocha">public.notices</code>
            </span>
          </div>
        </EmptyState>
      </div>
    </section>
  )
}
