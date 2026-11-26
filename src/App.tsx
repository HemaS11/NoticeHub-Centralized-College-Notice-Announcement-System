import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import StaffDashboard from './pages/staff/StaffDashboard'
import StudentDashboard from './pages/student/StudentDashboard'
import type { UserRole } from './types/database'

function HomeRedirect() {
  const { profile, loading, user } = useAuth()

  if (loading) {
    return (
      <div
        className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-warm-ivory"
        role="status"
        aria-label="Loading NoticeHub..."
      >
        <div className="relative flex h-12 w-12 items-center justify-center">
          <div className="absolute h-12 w-12 animate-ping rounded-full bg-pista opacity-40" />
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-beige border-t-mocha shadow-sm" />
        </div>
        <p className="text-sm font-medium text-taupe animate-pulse">Loading NoticeHub...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const role: UserRole = profile?.role ?? (user.user_metadata?.role as UserRole) ?? 'student'
  return <Navigate to={role === 'staff' ? '/staff' : '/student'} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AppLayout />}>
            {/* Root redirect */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Authentication routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Role-protected dashboards */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRole="staff">
                  <StaffDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
