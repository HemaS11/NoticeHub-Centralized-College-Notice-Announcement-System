import {
  Archive,
  ArrowUpRight,
  Check,
  Edit3,
  FileText,
  LoaderCircle,
  Trash2,
} from 'lucide-react'
import type { Notice, NoticeStatus } from '../../types/database'

interface StaffNoticeCardProps {
  notice: Notice
  busy: boolean
  onEdit: (notice: Notice) => void
  onStatusChange: (notice: Notice, status: NoticeStatus) => void
  onDelete: (notice: Notice) => void
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

const statusStyles: Record<NoticeStatus, string> = {
  published: 'border-pista bg-pista/40 text-espresso',
  draft: 'border-champagne/70 bg-champagne/20 text-mocha',
  archived: 'border-beige bg-beige-light text-taupe',
}

export default function StaffNoticeCard({
  notice,
  busy,
  onEdit,
  onStatusChange,
  onDelete,
}: StaffNoticeCardProps) {
  const requestDelete = () => {
    if (window.confirm(`Delete “${notice.title}”? This action cannot be undone.`)) {
      onDelete(notice)
    }
  }

  return (
    <article className="flex flex-col rounded-2xl border border-beige bg-warm-ivory p-5 shadow-sm transition hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="rounded-lg border border-beige bg-soft-sage px-2.5 py-1 text-xs font-semibold text-mocha">
            {notice.category}
          </span>
          <span className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[notice.status]}`}>
            {notice.status}
          </span>
        </div>
        <span className="shrink-0 text-xs text-taupe">{formatDate(notice.created_at)}</span>
      </div>

      <h2 className="mt-4 break-words font-serif text-xl font-bold text-espresso">{notice.title}</h2>
      <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-taupe">
        {notice.content}
      </p>

      {notice.attachment_url && notice.attachment_name && (
        <a
          href={notice.attachment_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex w-fit max-w-full items-center gap-2 rounded-lg border border-beige bg-soft-sage/60 px-3 py-2 text-sm font-medium text-mocha hover:border-pista hover:bg-soft-sage"
        >
          <FileText size={15} className="shrink-0 text-champagne" aria-hidden="true" />
          <span className="truncate">{notice.attachment_name}</span>
          <ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
        </a>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-beige pt-4">
        <button
          type="button"
          disabled={busy}
          onClick={() => onEdit(notice)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-beige px-3 py-2 text-xs font-semibold text-mocha hover:bg-soft-sage disabled:opacity-50"
        >
          <Edit3 size={14} aria-hidden="true" />
          Edit
        </button>
        {notice.status !== 'published' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onStatusChange(notice, 'published')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-pista bg-soft-sage px-3 py-2 text-xs font-semibold text-espresso hover:bg-pista/40 disabled:opacity-50"
          >
            {busy ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}
            Publish
          </button>
        )}
        {notice.status !== 'draft' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onStatusChange(notice, 'draft')}
            className="rounded-lg border border-champagne/70 px-3 py-2 text-xs font-semibold text-mocha hover:bg-champagne/15 disabled:opacity-50"
          >
            Move to Draft
          </button>
        )}
        {notice.status !== 'archived' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onStatusChange(notice, 'archived')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-beige px-3 py-2 text-xs font-semibold text-taupe hover:bg-beige-light disabled:opacity-50"
          >
            <Archive size={14} aria-hidden="true" />
            Archive
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={requestDelete}
          aria-label={`Delete ${notice.title}`}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 size={14} aria-hidden="true" />
          Delete
        </button>
      </div>
    </article>
  )
}
