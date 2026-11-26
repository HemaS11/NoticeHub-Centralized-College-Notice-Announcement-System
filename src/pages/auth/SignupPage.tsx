import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { UserRole } from '../../types/database'

export default function SignupPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<UserRole>('student')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccessMessage('')
    setSubmitting(true)

    try {
      await signUp(email.trim(), password, fullName.trim(), role)
      setSuccessMessage(
        'Account created successfully! If email confirmation is enabled on your Supabase project, check your inbox. Redirecting to login...'
      )
      window.setTimeout(() => {
        navigate('/login', { replace: true })
      }, 2500)
    } catch (cause) {
      if (cause instanceof Error) {
        setError(cause.message)
      } else {
        setError('Unable to create your account. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center justify-center px-5 py-12 sm:px-8 bg-warm-ivory">
      <div className="w-full max-w-lg">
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
              Get Started
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-espresso font-serif">
              Create your NoticeHub account
            </h1>
            <p className="mt-1.5 text-sm text-taupe">
              Select your role and enter your details to join your campus communication hub.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {/* Role Selection Tabs */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-espresso mb-2">
                I am registering as:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex items-center justify-center gap-2.5 rounded-2xl border-2 p-3.5 text-sm font-semibold transition ${
                    role === 'student'
                      ? 'border-pista bg-soft-sage text-mocha shadow-sm'
                      : 'border-beige bg-warm-ivory text-taupe hover:border-mocha/40'
                  }`}
                >
                  <GraduationCap
                    size={19}
                    className={role === 'student' ? 'text-mocha' : 'text-taupe'}
                  />
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('staff')}
                  className={`flex items-center justify-center gap-2.5 rounded-2xl border-2 p-3.5 text-sm font-semibold transition ${
                    role === 'staff'
                      ? 'border-pista bg-soft-sage text-mocha shadow-sm'
                      : 'border-beige bg-warm-ivory text-taupe hover:border-mocha/40'
                  }`}
                >
                  <Briefcase
                    size={18}
                    className={role === 'staff' ? 'text-mocha' : 'text-taupe'}
                  />
                  <span>Faculty / Staff</span>
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-espresso">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <UserRound
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={role === 'staff' ? 'Prof. Sarah Jenkins' : 'Alex Johnson'}
                  className="w-full rounded-xl border border-beige bg-soft-sage/50 py-3 pl-11 pr-4 text-sm text-espresso outline-none transition placeholder:text-taupe/60 focus:border-pista focus:bg-warm-ivory focus:ring-4 focus:ring-pista/30"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-espresso">
                College Email Address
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
                  placeholder={role === 'staff' ? 'faculty@college.edu' : 'student@college.edu'}
                  className="w-full rounded-xl border border-beige bg-soft-sage/50 py-3 pl-11 pr-4 text-sm text-espresso outline-none transition placeholder:text-taupe/60 focus:border-pista focus:bg-warm-ivory focus:ring-4 focus:ring-pista/30"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-espresso">
                Password
              </label>
              <div className="relative mt-1.5">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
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
              <p className="mt-1 text-[11px] text-taupe">Must be at least 6 characters long.</p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50/80 p-3.5 text-xs text-rose-900"
              >
                <AlertCircle size={16} className="shrink-0 text-rose-700 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-pista bg-soft-sage p-3.5 text-xs text-espresso"
              >
                <CheckCircle2 size={16} className="shrink-0 text-pista mt-0.5" />
                <span className="leading-relaxed">{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-mocha py-3.5 text-sm font-semibold text-warm-ivory shadow-md transition hover:bg-mocha-dark focus:outline-none focus:ring-4 focus:ring-pista/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <span>Creating account...</span>
              ) : (
                <>
                  <span>Create {role === 'staff' ? 'Staff' : 'Student'} Account</span>
                  <ArrowRight size={17} aria-hidden="true" className="text-champagne" />
                </>
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-taupe">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-mocha hover:text-mocha-dark hover:underline"
            >
              Sign in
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
