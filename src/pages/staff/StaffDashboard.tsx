import { useEffect, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  Archive,
  FileCheck2,
  FileEdit,
  FileText,
  Plus,
  Shield,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import type { Database, Notice, NoticeStatus } from '../../types/database'
import NoticeFormModal, { type NoticeFormValues } from './NoticeFormModal'
import StaffNoticeCard from './StaffNoticeCard'

// Remap interface-backed rows locally so Supabase keeps the shared CRUD calls typed.
type TableWithRecordRow<Table> = Table extends { Row: infer Row }
  ? Omit<Table, 'Row'> & { Row: { [Key in keyof Row]: Row[Key] } }
  : never
type NoticeDatabase = Omit<Database, 'public'> & {
  public: Omit<Database['public'], 'Tables' | 'Views'> & {
    Tables: {
      [Name in keyof Database['public']['Tables']]: TableWithRecordRow<
        Database['public']['Tables'][Name]
      >
    }
    Views: {}
  }
}
const noticeClient = supabase as SupabaseClient<NoticeDatabase>

type StatusFilter = 'all' | NoticeStatus

const filters: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Published', value: 'published' },
  { label: 'Drafts', value: 'draft' },
  { label: 'Archived', value: 'archived' },
]

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function getStoragePath(publicUrl: string): string | null {
  const marker = '/storage/v1/object/public/notice-attachments/'
  const pathStart = publicUrl.indexOf(marker)
  if (pathStart === -1) return null

  try {
    return decodeURIComponent(publicUrl.slice(pathStart + marker.length))
  } catch {
    return publicUrl.slice(pathStart + marker.length)
  }
}

function releaseLocalAttachment(url: string | null) {
  if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
}

export default function StaffDashboard() {
  const { profile, session, user } = useAuth()
  const [notices, setNotices] = useState<Notice[]>([])
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [busyNoticeId, setBusyNoticeId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null)
  const localAttachmentUrls = useRef(new Set<string>())
  const hasRealSession =
    isSupabaseConfigured && Boolean(session?.user && user && session.user.id === user.id)
  const loading = hasRealSession && user?.id !== loadedUserId
  const staffName =
    profile?.full_name ?? (user?.user_metadata?.full_name as string | undefined) ?? 'Faculty Member'

  useEffect(() => {
    const localUrls = localAttachmentUrls.current
    return () => {
      localUrls.forEach((url) => URL.revokeObjectURL(url))
      localUrls.clear()
    }
  }, [])

  useEffect(() => {
    if (!hasRealSession || !user) return

    let active = true
    const activeUserId = user.id

    void (async () => {
      try {
        const { data, error } = await noticeClient
          .from('notices')
          .select('*')
          .order('created_at', { ascending: false })
        if (error) throw error
        if (active) {
          setNotices(data ?? [])
          setFeedback(null)
        }
      } catch (error) {
        if (active) {
          setFeedback({ message: `Could not load notices: ${getErrorMessage(error)}`, error: true })
        }
      } finally {
        if (active) setLoadedUserId(activeUserId)
      }
    })()

    return () => {
      active = false
    }
  }, [hasRealSession, user])

  const openCreateForm = () => {
    setEditingNotice(null)
    setIsFormOpen(true)
    setFeedback(null)
  }

  const handleSave = async (
    values: NoticeFormValues,
    setProgress: (message: string) => void
  ): Promise<string | null> => {
    if (!user) throw new Error('You must be signed in to create a notice.')

    const previousNotice = editingNotice
    let attachmentUrl = values.removeAttachment ? null : previousNotice?.attachment_url ?? null
    let attachmentName = values.removeAttachment ? null : previousNotice?.attachment_name ?? null
    let uploadedPath: string | null = null

    if (values.file && hasRealSession) {
      setProgress('Uploading attachment…')
      uploadedPath = `${user.id}/${Date.now()}_${values.file.name}`
      const { error } = await supabase.storage
        .from('notice-attachments')
        .upload(uploadedPath, values.file, { contentType: values.file.type, upsert: false })
      if (error) throw error

      const { data } = supabase.storage.from('notice-attachments').getPublicUrl(uploadedPath)
      attachmentUrl = data.publicUrl
      attachmentName = values.file.name
    } else if (values.file) {
      const localUrl = URL.createObjectURL(values.file)
      localAttachmentUrls.current.add(localUrl)
      attachmentUrl = localUrl
      attachmentName = values.file.name
    }

    const savedAt = new Date().toISOString()
    let savedNotice: Notice

    if (hasRealSession) {
      setProgress('Saving notice…')
      const noticeValues = {
        title: values.title,
        content: values.content,
        category: values.category,
        status: values.status,
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
      }

      try {
        const result = previousNotice
          ? await noticeClient
              .from('notices')
              .update(noticeValues)
              .eq('id', previousNotice.id)
              .select()
              .single()
          : await noticeClient
              .from('notices')
              .insert({ ...noticeValues, created_by: user.id })
              .select()
              .single()

        if (result.error) throw result.error
        savedNotice = result.data
      } catch (error) {
        if (uploadedPath) {
          const { error: cleanupError } = await supabase.storage
            .from('notice-attachments')
            .remove([uploadedPath])
          if (cleanupError) {
            throw new Error(
              `${getErrorMessage(error)} The newly uploaded attachment could not be cleaned up: ${cleanupError.message}`
            )
          }
        }
        throw error
      }
    } else {
      setProgress('Saving demo notice…')
      savedNotice = {
        id: previousNotice?.id ?? crypto.randomUUID(),
        title: values.title,
        content: values.content,
        category: values.category,
        status: values.status,
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
        created_by: previousNotice?.created_by ?? user.id,
        created_at: previousNotice?.created_at ?? savedAt,
        updated_at: savedAt,
      }
    }

    setNotices((current) =>
      [savedNotice, ...current.filter((notice) => notice.id !== savedNotice.id)].sort(
        (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
      )
    )

    if (previousNotice?.attachment_url && previousNotice.attachment_url !== attachmentUrl) {
      if (hasRealSession) {
        const oldPath = getStoragePath(previousNotice.attachment_url)
        if (!oldPath) return 'Notice saved, but its previous attachment could not be located for cleanup.'
        const { error } = await supabase.storage.from('notice-attachments').remove([oldPath])
        if (error) return `Notice saved, but the previous attachment could not be removed: ${error.message}`
      } else {
        localAttachmentUrls.current.delete(previousNotice.attachment_url)
        releaseLocalAttachment(previousNotice.attachment_url)
      }
    }

    return null
  }

  const updateStatus = async (notice: Notice, status: NoticeStatus) => {
    setBusyNoticeId(notice.id)
    setFeedback(null)
    try {
      if (hasRealSession) {
        const { error } = await noticeClient.from('notices').update({ status }).eq('id', notice.id)
        if (error) throw error
      }
      setNotices((current) =>
        current.map((item) =>
          item.id === notice.id ? { ...item, status, updated_at: new Date().toISOString() } : item
        )
      )
      setFeedback({ message: `Notice ${status === 'draft' ? 'moved to drafts' : status}.`, error: false })
    } catch (error) {
      setFeedback({ message: `Could not update notice: ${getErrorMessage(error)}`, error: true })
    } finally {
      setBusyNoticeId(null)
    }
  }

  const deleteNotice = async (notice: Notice) => {
    setBusyNoticeId(notice.id)
    setFeedback(null)
    try {
      if (hasRealSession) {
        const { error } = await noticeClient.from('notices').delete().eq('id', notice.id)
        if (error) throw error
      }
      setNotices((current) => current.filter((item) => item.id !== notice.id))

      if (notice.attachment_url && hasRealSession) {
        const path = getStoragePath(notice.attachment_url)
        if (!path) {
          setFeedback({
            message: 'Notice deleted, but its attachment could not be located for cleanup.',
            error: true,
          })
          return
        }
        const { error } = await supabase.storage.from('notice-attachments').remove([path])
        if (error) {
          setFeedback({
            message: `Notice deleted, but its attachment could not be removed: ${error.message}`,
            error: true,
          })
          return
        }
      } else if (notice.attachment_url) {
        localAttachmentUrls.current.delete(notice.attachment_url)
        releaseLocalAttachment(notice.attachment_url)
      }

      setFeedback({ message: 'Notice deleted.', error: false })
    } catch (error) {
      setFeedback({ message: `Could not delete notice: ${getErrorMessage(error)}`, error: true })
    } finally {
      setBusyNoticeId(null)
    }
  }

  const visibleNotices =
    filter === 'all' ? notices : notices.filter((notice) => notice.status === filter)
  const stats = [
    { label: 'Total Notices', value: notices.length, icon: FileText, iconColor: 'text-mocha' },
    {
      label: 'Published',
      value: notices.filter((notice) => notice.status === 'published').length,
      icon: FileCheck2,
      iconColor: 'text-pista',
    },
    {
      label: 'Drafts',
      value: notices.filter((notice) => notice.status === 'draft').length,
      icon: FileEdit,
      iconColor: 'text-champagne',
    },
    {
      label: 'Archived',
      value: notices.filter((notice) => notice.status === 'archived').length,
      icon: Archive,
      iconColor: 'text-taupe',
    },
  ]

  return (
    <section className="mx-auto max-w-7xl bg-warm-ivory px-5 py-8 sm:px-8 sm:py-12">
      <div className="flex flex-col justify-between gap-6 border-b border-beige pb-8 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-soft-sage px-3 py-1 text-xs font-semibold uppercase tracking-wider text-mocha">
            <Shield size={12} className="text-champagne" />
            Faculty &amp; Staff Portal
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
            Welcome, {staffName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-taupe">
            Create, publish, and manage college announcements and departmental notices.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-mocha px-5 py-3 text-sm font-semibold text-warm-ivory shadow-md transition hover:bg-mocha-dark focus:outline-none focus:ring-4 focus:ring-pista/40"
        >
          <Plus size={18} aria-hidden="true" />
          Create Notice
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, iconColor }) => (
          <div key={label} className="rounded-2xl border border-beige bg-soft-sage p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-taupe">{label}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-warm-ivory shadow-sm">
                <Icon size={17} className={iconColor} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-espresso">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" aria-label="Filter notices by status">
          {filters.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                filter === value
                  ? 'border border-pista bg-pista text-espresso shadow-sm'
                  : 'border border-beige bg-warm-ivory text-taupe hover:border-mocha/40 hover:text-espresso'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {!hasRealSession && (
          <span className="text-xs text-taupe">Demo mode — changes are stored for this session only.</span>
        )}
      </div>

      {feedback && (
        <p
          role={feedback.error ? 'alert' : 'status'}
          className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
            feedback.error
              ? 'border-red-300 bg-red-50 text-red-800'
              : 'border-pista bg-soft-sage text-espresso'
          }`}
        >
          {feedback.message}
        </p>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-taupe" role="status">
            <span className="h-9 w-9 animate-spin rounded-full border-4 border-beige border-t-mocha" />
            <span className="text-sm">Loading notices…</span>
          </div>
        ) : visibleNotices.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {visibleNotices.map((notice) => (
              <StaffNoticeCard
                key={notice.id}
                notice={notice}
                busy={busyNoticeId === notice.id}
                onEdit={(selectedNotice) => {
                  setEditingNotice(selectedNotice)
                  setIsFormOpen(true)
                  setFeedback(null)
                }}
                onStatusChange={(selectedNotice, status) => void updateStatus(selectedNotice, status)}
                onDelete={(selectedNotice) => void deleteNotice(selectedNotice)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border-2 border-dashed border-beige bg-soft-sage/40 px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-ivory text-champagne shadow-sm">
              <FileText size={23} aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-serif text-xl font-bold text-espresso">
              {filter === 'all' ? 'No notices yet' : `No ${filter === 'draft' ? 'drafts' : filter} notices`}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-taupe">
              {filter === 'all'
                ? 'Create your first notice to share important updates with students.'
                : 'Notices matching this status will appear here.'}
            </p>
            {filter === 'all' && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-mocha px-4 py-2.5 text-sm font-semibold text-warm-ivory hover:bg-mocha-dark"
              >
                <Plus size={16} aria-hidden="true" />
                Create Notice
              </button>
            )}
          </div>
        )}
      </div>

      {isFormOpen && (
        <NoticeFormModal
          key={editingNotice?.id ?? 'new-notice'}
          notice={editingNotice}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSave}
          onSuccess={(warning) => {
            setFeedback({
              message: warning ? `Notice saved. ${warning}` : 'Notice saved successfully.',
              error: Boolean(warning),
            })
          }}
        />
      )}
    </section>
  )
}
