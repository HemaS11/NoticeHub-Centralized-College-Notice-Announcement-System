
import { useEffect, useState } from 'react'
import {
  BellRing,
  BookOpen,
  Calendar,
  GraduationCap,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import type { Notice } from '../../types/database'

const demoNotices: Notice[] = [
  {
    id: 'demo-notice-1',
    title: 'Internal Assessment Examination Timetable',
    content:
      'The internal assessment examinations will commence shortly. Students are requested to check with their respective departments for the detailed timetable and prepare accordingly.',
    category: 'Examination',
    status: 'published',
    attachment_url: null,
    attachment_name: null,
    created_by: 'demo-staff-id',
    created_at: '2026-12-05T09:00:00.000Z',
    updated_at: '2026-12-05T09:00:00.000Z',
  },
  {
    id: 'demo-notice-2',
    title: 'Technical Symposium Registration',
    content:
      'Registrations are open for the upcoming college technical symposium. Interested students can register through their department coordinators. Participate and showcase your technical skills!',
    category: 'Events',
    status: 'published',
    attachment_url: null,
    attachment_name: null,
    created_by: 'demo-staff-id',
    created_at: '2026-12-04T09:00:00.000Z',
    updated_at: '2026-12-04T09:00:00.000Z',
  },
  {
    id: 'demo-notice-3',
    title: 'Library Book Return Reminder',
    content:
      'All students are requested to return borrowed library books before the due date to avoid late fees. Please contact the library staff if you need assistance.',
    category: 'General',
    status: 'published',
    attachment_url: null,
    attachment_name: null,
    created_by: 'demo-staff-id',
    created_at: '2026-12-03T09:00:00.000Z',
    updated_at: '2026-12-03T09:00:00.000Z',
  },
]

export default function StudentDashboard() {
  const { profile, user } = useAuth()

  const studentName =
    profile?.full_name ??
    (user?.user_metadata?.full_name as string) ??
    'Student'

  const isDemo = user?.id === 'demo-student-id'

  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isMounted = true

    const fetchNotices = async () => {
      setLoading(true)
      setError(null)

      // Demo mode uses sample notices instead of Supabase.
      if (isDemo) {
        if (isMounted) {
          setNotices(demoNotices)
          setLoading(false)
        }
        return
      }

      // Normal student login fetches actual published notices.
      try {
        const { data, error: fetchError } = await supabase
          .from('notices')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false })

        if (fetchError) {
          throw fetchError
        }

        if (isMounted) {
          setNotices(data ?? [])
        }
      } catch (err: unknown) {
        if (isMounted) {
          const errorMessage =
            err instanceof Error
              ? err.message
              : typeof err === 'object' &&
                  err !== null &&
                  'message' in err &&
                  typeof err.message === 'string'
                ? err.message
                : 'Unknown error occurred.'

          setError(errorMessage)
          setNotices([])
          console.error('Student notice fetch error:', err)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    void fetchNotices()

    return () => {
      isMounted = false
    }
  }, [retryCount, isDemo])

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <section className="mx-auto max-w-7xl bg-warm-ivory px-5 py-8 sm:px-8 sm:py-12">

      {/* Header */}
      <div className="border-b border-beige pb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-pista bg-soft-sage px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mocha">
          <GraduationCap size={14} />
          Student Notice Feed
        </span>

        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
          Welcome back, {studentName}
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-taupe">
          Browse verified announcements, exam timetables, fee circulars, and
          departmental updates.
        </p>

        {isDemo && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-champagne bg-white px-4 py-2 text-xs font-semibold text-mocha">
            <BellRing size={15} />
            Demo Preview – Sample notices are displayed
          </div>
        )}
      </div>

      {/* Feed Heading */}
      <div className="mt-8 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-espresso">
            Latest Notices
          </h2>
          <p className="mt-1 text-sm text-taupe">
            {isDemo
              ? 'Example announcements for preview'
              : 'Notices published by your college'}
          </p>
        </div>

        <span className="rounded-xl border border-beige bg-white px-3 py-2 text-xs font-semibold text-mocha">
          {notices.length} {notices.length === 1 ? 'Notice' : 'Notices'}
        </span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="mt-8 rounded-2xl border border-beige bg-white p-10 text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-mocha"
          />
          <p className="mt-4 text-sm font-medium text-espresso">
            Loading notices...
          </p>
          <p className="mt-1 text-xs text-taupe">
            Please wait while we fetch the latest announcements.
          </p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="font-semibold text-red-800">
            Unable to load notices
          </p>

          <p className="mt-2 break-words text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-mocha px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-espresso"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && notices.length === 0 && (
        <div className="mt-8 rounded-3xl border-2 border-dashed border-beige bg-soft-sage/30 p-10 text-center sm:p-16">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warm-ivory text-champagne shadow-sm">
            <BellRing size={26} />
          </span>

          <h3 className="mt-4 font-serif text-xl font-bold text-espresso">
            No notices yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-taupe">
            There are no published notices at the moment. Once faculty publish
            announcements, they will appear here.
          </p>
        </div>
      )}

      {/* Published Notice Cards */}
      {!loading && !error && notices.length > 0 && (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {notices.map((notice) => (
            <article
              key={notice.id}
              className="rounded-2xl border border-beige bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-sage px-3 py-1.5 text-xs font-semibold text-mocha">
                  <BookOpen size={13} />
                  {notice.category}
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs text-taupe">
                  <Calendar size={14} />
                  {formatDate(notice.created_at)}
                </span>
              </div>

              <h3 className="mt-4 font-serif text-xl font-bold text-espresso">
                {notice.title}
              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-taupe">
                {notice.content}
              </p>

              {notice.attachment_name && (
                <div className="mt-5 rounded-xl border border-beige bg-warm-ivory px-4 py-3 text-xs text-mocha">
                  Attachment available: {notice.attachment_name}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
