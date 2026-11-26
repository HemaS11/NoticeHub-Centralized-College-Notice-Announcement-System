import {
  ArrowRight,
  Bell,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  AlertCircle,
  Briefcase,
  GraduationCap,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { UserRole } from '../../types/database'

export default function LoginPage() {
  const { signIn, signInDemo, profile, user, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Redirect if already authenticated
  useEffect(() => {
    if (!loading && user) {
      const role: UserRole = profile?.role ?? (user.user_metadata?.role as UserRole) ?? 'student'
      const destination = role === 'staff' ? '/staff' : '/student'
      navigate(destination, { replace: true })
    }
  }, [user, profile, loading, navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const signedInProfile = await signIn(email.trim(), password)
      const targetRole: UserRole = signedInProfile?.role ?? 'student'
      const fromPath = (location.state as { from?: { pathname?: string } })?.from?.pathname
      const destination = fromPath || (targetRole === 'staff' ? '/staff' : '/student')
      navigate(destination, { replace: true })
    } catch (cause) {
      if (cause instanceof Error) {
        if (cause.message.toLowerCase().includes('invalid login credentials')) {
          setError(
            'Invalid login credentials. If you have not created an account yet, please click "Create account" below or use the One-Click Demo buttons.'
          )
        } else if (cause.message.toLowerCase().includes('email not confirmed')) {
          setError(
            'Your email has not been confirmed yet. Please verify your email via the confirmation link or use the One-Click Demo buttons.'
          )
        } else {
          setError(cause.message)
        }
      } else {
        setError('Unable to sign in. Please verify your credentials and try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function handleQuickDemo(role: UserRole) {
    const p = signInDemo(role)
    const destination = p.role === 'staff' ? '/staff' : '/student'
    navigate(destination, { replace: true })
  }

  return (
    <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-20 bg-warm-ivory">
      {/* Left hero banner */}
      <div className="hidden max-w-xl lg:block">
        <span className="inline-flex items-center gap-2 rounded-full border border-beige bg-soft-sage px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-mocha shadow-sm">
          <span className="h-2 w-2 rounded-full bg-pista animate-pulse" />
          Campus Communications Reimagined
        </span>

        <h1 className="mt-7 font-serif text-5xl font-bold leading-[1.12] tracking-tight text-espresso">
          Important updates,{' '}
          <span className="text-mocha">
            all in one place.
          </span>
        </h1>

        <p className="mt-6 max-w-lg text-lg leading-relaxed text-taupe">
          NoticeHub connects department heads, faculty, and students with real-time, verified
          announcements, deadlines, and official college circulars.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-4">
          <div className="flex items-start gap-3 rounded-2xl border border-beige bg-soft-sage p-4 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warm-ivory text-champagne shadow-sm">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-espresso">Role-Based Access</h3>
              <p className="mt-0.5 text-xs text-taupe">Staff publish; students read</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-beige bg-soft-sage p-4 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warm-ivory text-champagne shadow-sm">
              <Bell size={20} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-espresso">Real-Time Alerts</h3>
              <p className="mt-0.5 text-xs text-taupe">Live feed of campus notices</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="mx-auto w-full max-w-md">
        {!isSupabaseConfigured && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-champagne/40 bg-soft-sage p-4 text-xs text-mocha shadow-sm">
            <AlertCircle size={18} className="shrink-0 text-champagne mt-0.5" />
            <div>
              <p className="font-semibold text-espresso">Supabase Setup Required</p>
              <p className="mt-1 text-taupe">
                Update <code className="rounded bg-beige/60 px-1 py-0.5 font-mono text-espresso">.env</code> with
                your actual Supabase URL &amp; Anon Key to enable live database authentication.
              </p>
            </div>
          </div>
        )}

        <div className="rounded-3xl border border-beige bg-warm-ivory/80 backdrop-blur-sm p-7 shadow-xl shadow-mocha/5 sm:p-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-mocha">
              Welcome back
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-espresso font-serif">
              Sign in to NoticeHub
            </h2>
            <p className="mt-1.5 text-sm text-taupe">
              Enter your college email and password to access your dashboard.
            </p>
          </div>

          {/* Quick 1-Click Demo Buttons */}
          <div className="mt-5 rounded-2xl border border-beige bg-soft-sage/60 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-mocha mb-2">
              <Sparkles size={14} className="text-champagne" />
              <span>Instant Team Testing (1-Click Preview):</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('staff')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-beige bg-warm-ivory px-3 py-2 text-xs font-semibold text-espresso shadow-xs hover:border-mocha hover:text-mocha transition"
              >
                <Briefcase size={13} className="text-champagne" />
                <span>Staff Portal</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-beige bg-warm-ivory px-3 py-2 text-xs font-semibold text-espresso shadow-xs hover:border-mocha hover:text-mocha transition"
              >
                <GraduationCap size={14} className="text-pista" />
                <span>Student Feed</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-espresso">
                College Email
              </label>
              <div className="relative mt-1.5">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu or staff@college.edu"
                  className="w-full rounded-xl border border-beige bg-soft-sage/50 py-3 pl-11 pr-4 text-sm text-espresso outline-none transition placeholder:text-taupe/60 focus:border-pista focus:bg-warm-ivory focus:ring-4 focus:ring-pista/30"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium uppercase tracking-wider text-espresso">
                  Password
                </label>
              </div>
              <div className="relative mt-1.5">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-beige bg-soft-sage/50 py-3 pl-11 pr-11 text-sm text-espresso outline-none transition placeholder:text-taupe/60 focus:border-pista focus:bg-warm-ivory focus:ring-4 focus:ring-pista/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-taupe hover:text-espresso focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50/80 p-3.5 text-xs text-rose-900"
              >
                <AlertCircle size={16} className="shrink-0 text-rose-700 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-mocha py-3.5 text-sm font-semibold text-warm-ivory shadow-md transition hover:bg-mocha-dark focus:outline-none focus:ring-4 focus:ring-pista/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight size={17} aria-hidden="true" className="text-champagne" />
                </>
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-taupe">
            Don&apos;t have an account yet?{' '}
            <Link
              to="/signup"
              className="font-semibold text-mocha hover:text-mocha-dark hover:underline"
            >
              Create account
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-xs text-taupe">
          NoticeHub &bull; Centralized College Notice &amp; Announcement System
        </p>
      </div>
    </section>
  )
}
