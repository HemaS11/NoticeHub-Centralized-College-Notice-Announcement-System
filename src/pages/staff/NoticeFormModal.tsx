import { useState, type FormEvent } from 'react'
import { FilePlus2, LoaderCircle, Paperclip, Trash2, X } from 'lucide-react'
import type { Notice, NoticeStatus } from '../../types/database'

const categories = ['Academics', 'Exams', 'Placements', 'Events', 'Administration', 'General']
const maxFileSize = 10 * 1024 * 1024
const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.webp']

export interface NoticeFormValues {
  title: string
  category: string
  content: string
  status: NoticeStatus
  file: File | null
  removeAttachment: boolean
}

interface NoticeFormModalProps {
  notice: Notice | null
  onClose: () => void
  onSave: (values: NoticeFormValues, setProgress: (message: string) => void) => Promise<string | null>
  onSuccess: (warning: string | null) => void
}

export default function NoticeFormModal({
  notice,
  onClose,
  onSave,
  onSuccess,
}: NoticeFormModalProps) {
  const [title, setTitle] = useState(notice?.title ?? '')
  const [category, setCategory] = useState(notice?.category ?? 'General')
  const [content, setContent] = useState(notice?.content ?? '')
  const [status, setStatus] = useState<NoticeStatus>(
    notice?.status === 'published' || notice?.status === 'archived' ? notice.status : 'draft'
  )
  const [file, setFile] = useState<File | null>(null)
  const [removeAttachment, setRemoveAttachment] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('Saving notice…')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const chooseFile = (selectedFile: File | undefined, input: HTMLInputElement) => {
    if (!selectedFile) return
    const lowerName = selectedFile.name.toLowerCase()
    if (!allowedExtensions.some((extension) => lowerName.endsWith(extension))) {
      setErrorMessage('Choose a PDF or image file (.png, .jpg, .jpeg, .webp).')
      input.value = ''
      return
    }
    if (selectedFile.size > maxFileSize) {
      setErrorMessage('The attachment must be 10MB or smaller.')
      input.value = ''
      return
    }
    setErrorMessage(null)
    setFile(selectedFile)
    setRemoveAttachment(false)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage(null)
    if (!title.trim() || !content.trim()) {
      setErrorMessage('Enter both a title and notice content.')
      return
    }
    setBusy(true)
    setProgress(file ? 'Uploading attachment…' : 'Saving notice…')
    try {
      const warning = await onSave(
        {
          title: title.trim(),
          category,
          content: content.trim(),
          status,
          file,
          removeAttachment,
        },
        setProgress
      )
      onSuccess(warning)
      onClose()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save this notice.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-espresso/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="notice-form-title"
        className="my-auto w-full max-w-2xl rounded-3xl border border-beige bg-warm-ivory shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-beige px-6 py-5 sm:px-8">
          <div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-soft-sage text-mocha">
              <FilePlus2 size={20} aria-hidden="true" />
            </span>
            <h2 id="notice-form-title" className="mt-3 font-serif text-2xl font-bold text-espresso">
              {notice ? 'Edit notice' : 'Create a notice'}
            </h2>
            <p className="mt-1 text-sm text-taupe">Share a clear, up-to-date announcement.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close notice form"
            className="rounded-lg p-2 text-taupe hover:bg-soft-sage hover:text-espresso disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={(event) => void submit(event)} className="space-y-5 px-6 py-6 sm:px-8">
          <div>
            <label htmlFor="notice-title" className="mb-1.5 block text-sm font-semibold text-espresso">
              Title <span className="text-red-700">*</span>
            </label>
            <input
              id="notice-title"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Mid-semester examination schedule"
              className="w-full rounded-xl border border-beige bg-soft-sage/60 px-4 py-3 text-sm text-espresso outline-none placeholder:text-taupe focus:border-mocha focus:ring-2 focus:ring-pista/50"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="notice-category" className="mb-1.5 block text-sm font-semibold text-espresso">
                Category
              </label>
              <select
                id="notice-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-xl border border-beige bg-soft-sage/60 px-4 py-3 text-sm text-espresso outline-none focus:border-mocha focus:ring-2 focus:ring-pista/50"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="notice-status" className="mb-1.5 block text-sm font-semibold text-espresso">
                Status
              </label>
              <select
                id="notice-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as NoticeStatus)}
                className="w-full rounded-xl border border-beige bg-soft-sage/60 px-4 py-3 text-sm text-espresso outline-none focus:border-mocha focus:ring-2 focus:ring-pista/50"
              >
                {notice?.status === 'archived' && <option value="archived">Archived</option>}
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="notice-content" className="mb-1.5 block text-sm font-semibold text-espresso">
              Content <span className="text-red-700">*</span>
            </label>
            <textarea
              id="notice-content"
              required
              rows={6}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write the full notice details here..."
              className="w-full resize-y rounded-xl border border-beige bg-soft-sage/60 px-4 py-3 text-sm leading-relaxed text-espresso outline-none placeholder:text-taupe focus:border-mocha focus:ring-2 focus:ring-pista/50"
            />
          </div>

          <div>
            <label htmlFor="notice-attachment" className="mb-1.5 block text-sm font-semibold text-espresso">
              File attachment <span className="font-normal text-taupe">(optional, up to 10MB)</span>
            </label>
            <input
              id="notice-attachment"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              disabled={busy}
              onChange={(event) => chooseFile(event.target.files?.[0], event.currentTarget)}
              className="block w-full cursor-pointer rounded-xl border border-beige bg-soft-sage/60 text-sm text-taupe file:mr-4 file:border-0 file:bg-beige-light file:px-4 file:py-3 file:font-semibold file:text-mocha hover:file:bg-beige"
            />
            {(file || (notice?.attachment_name && !removeAttachment)) && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-beige bg-soft-sage/50 px-3 py-2 text-sm text-espresso">
                <span className="inline-flex min-w-0 items-center gap-2">
                  <Paperclip size={15} className="shrink-0 text-champagne" />
                  <span className="truncate">{file?.name ?? notice?.attachment_name}</span>
                  {file && notice?.attachment_name && (
                    <span className="text-xs text-taupe">(replaces current)</span>
                  )}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (file) setFile(null)
                    else setRemoveAttachment(true)
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-taupe hover:bg-warm-ivory hover:text-red-800"
                >
                  <Trash2 size={14} />
                  {file ? 'Remove selection' : 'Remove attachment'}
                </button>
              </div>
            )}
            {removeAttachment && (
              <p className="mt-2 text-xs font-medium text-taupe">The existing attachment will be removed when saved.</p>
            )}
          </div>

          {errorMessage && (
            <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-beige pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-xl border border-beige bg-warm-ivory px-5 py-2.5 text-sm font-semibold text-taupe hover:bg-soft-sage disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-mocha px-5 py-2.5 text-sm font-semibold text-warm-ivory hover:bg-mocha-dark disabled:cursor-wait disabled:opacity-70"
            >
              {busy && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
              {busy ? progress : notice ? 'Save changes' : 'Create notice'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
