/**
 * NoticeHub - Reusable Loading Spinner
 * Assigned Module: Niranjan (UI/Layout Lead)
 */

interface LoadingSpinnerProps {
  message?: string
  size?: 'sm' | 'md' | 'lg'
  fullHeight?: boolean
  className?: string
}

const SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps['size']>, string> = {
  sm: 'h-5 w-5 border-2',
  md: 'h-9 w-9 border-[3px]',
  lg: 'h-12 w-12 border-4',
}

export default function LoadingSpinner({
  message,
  size = 'md',
  fullHeight = false,
  className = '',
}: LoadingSpinnerProps) {
  const containerHeight = fullHeight ? 'min-h-[60vh]' : 'py-8'

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={message ?? 'Loading'}
      className={`flex flex-col items-center justify-center gap-3.5 text-center ${containerHeight} ${className}`}
    >
      <div className="relative flex items-center justify-center">
        {size === 'lg' && (
          <div
            className="absolute h-12 w-12 animate-ping rounded-full bg-pista/35"
            aria-hidden="true"
          />
        )}
        <div
          className={`animate-spin rounded-full border-beige border-t-mocha shadow-xs ${SIZE_CLASSES[size]}`}
          aria-hidden="true"
        />
      </div>
      {message && (
        <p className="text-sm font-medium text-taupe">{message}</p>
      )}
    </div>
  )
}
