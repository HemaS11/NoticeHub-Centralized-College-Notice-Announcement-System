/**
 * NoticeHub - Reusable Confirmation Dialog Component
 * Assigned Module: Niranjan (UI/Layout Lead)
 */

import { useEffect, useId, useRef } from 'react'
import { AlertTriangle, X } from 'lucide-react'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'primary' | 'danger'
  loading?: boolean
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
}: ConfirmDialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  const cancelButtonRef = useRef<HTMLButtonElement>(null)

  // Focus cancel button on open and support Escape key to close
  useEffect(() => {
    if (!isOpen) return

    cancelButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !loading) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, loading, onClose])

  if (!isOpen) return null

  const confirmButtonStyles =
    variant === 'danger'
      ? 'bg-red-700 text-warm-ivory hover:bg-red-800 focus:ring-red-300'
      : 'bg-mocha text-warm-ivory hover:bg-mocha-dark focus:ring-pista'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-espresso/45 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!loading) onClose()
        }}
        aria-hidden="true"
      />

      {/* Dialog Panel */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-beige bg-warm-ivory p-6 shadow-2xl shadow-espresso/15 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                variant === 'danger'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-beige bg-soft-sage text-mocha'
              }`}
            >
              <AlertTriangle size={20} aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="font-serif text-lg font-bold text-espresso"
              >
                {title}
              </h2>
              <p
                id={descriptionId}
                className="mt-1.5 text-sm leading-relaxed text-taupe"
              >
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="rounded-xl p-1.5 text-taupe transition hover:bg-soft-sage hover:text-espresso focus:outline-none focus:ring-2 focus:ring-pista disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onClose}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl border border-beige bg-warm-ivory px-4 py-2.5 text-xs font-semibold text-espresso shadow-xs transition hover:bg-soft-sage focus:outline-none focus:ring-2 focus:ring-pista disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={loading}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm transition focus:outline-none focus:ring-2 disabled:opacity-60 ${confirmButtonStyles}`}
          >
            {loading && (
              <span
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-warm-ivory/40 border-t-warm-ivory"
                aria-hidden="true"
              />
            )}
            <span>{loading ? 'Processing...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
