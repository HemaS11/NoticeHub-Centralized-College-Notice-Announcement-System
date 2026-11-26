import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types/database'

interface ProtectedRouteProps {
  allowedRole: UserRole
  children: ReactNode
}

export default function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  // 1. Show clean loading spinner in Mocha & Pista theme
  if (loading) {
    return (
      <div
        className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-warm-ivory"
        role="status"
        aria-label="Checking your account permissions..."
      >
        <div className="relative flex h-12 w-12 items-center justify-center">
          <div className="absolute h-12 w-12 animate-ping rounded-full bg-pista opacity-40" />
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-beige border-t-mocha shadow-sm" />
        </div>
        <p className="text-sm font-medium text-taupe animate-pulse">
          Verifying NoticeHub access...
        </p>
      </div>
    )
  }

  // 2. Redirect unauthenticated users to /login (with return location state)
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 3. Determine user's effective role (from database profile or fallback user metadata)
  const userRole: UserRole = profile?.role ?? (user.user_metadata?.role as UserRole) ?? 'student'

  // 4. Role mismatch redirect: if user is not allowed for this route, send them to their dashboard
  if (userRole !== allowedRole) {
    const targetDashboard = userRole === 'staff' ? '/staff' : '/student'
    return <Navigate to={targetDashboard} replace />
  }

  return <>{children}</>
}
