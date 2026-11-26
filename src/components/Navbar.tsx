/**
 * NoticeHub - Navigation Bar Component
 * Assigned Module: Niranjan (UI/Layout Lead)
 * Theme: Warm Ivory (#F5EFE4), Mocha Brown (#6F4E37), Champagne Gold (#C9A66B), Pista Green (#A8BFA0)
 */

import { Bell, GraduationCap, Briefcase, LogOut, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Error signing out:', err)
    }
  }

  const role = profile?.role ?? (user?.user_metadata?.role as 'staff' | 'student') ?? null
  const fullName = profile?.full_name ?? (user?.user_metadata?.full_name as string) ?? user?.email

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-warm-ivory/95 backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8"
        aria-label="Main navigation"
      >
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-espresso transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mocha text-warm-ivory shadow-sm">
            <Bell size={18} className="text-champagne" aria-hidden="true" />
          </span>
          <span className="font-serif text-xl tracking-tight text-espresso">
            Notice<span className="text-mocha">Hub</span>
          </span>
        </Link>

        {/* Right Section: User Profile & Actions */}
        {user ? (
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Role Badge */}
            {role && (
              <span
                className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize sm:inline-flex border ${
                  role === 'staff'
                    ? 'border-beige bg-soft-sage text-mocha'
                    : 'border-pista bg-pista/30 text-espresso'
                }`}
              >
                {role === 'staff' ? (
                  <Briefcase size={12} className="text-champagne" />
                ) : (
                  <GraduationCap size={14} className="text-mocha" />
                )}
                <span>{role}</span>
              </span>
            )}

            {/* User Name */}
            <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-espresso">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-soft-sage text-mocha">
                <User size={14} />
              </span>
              <span className="max-w-[160px] truncate">{fullName}</span>
            </div>

            {/* Sign Out Button */}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 rounded-xl border border-beige bg-warm-ivory px-3.5 py-2 text-xs font-semibold text-espresso shadow-sm transition hover:bg-soft-sage focus:outline-none focus:ring-2 focus:ring-pista"
              title="Sign out of your account"
            >
              <LogOut size={15} aria-hidden="true" className="text-taupe" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl px-3.5 py-2 text-xs font-semibold text-taupe hover:text-mocha"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="rounded-xl bg-mocha px-4 py-2 text-xs font-semibold text-warm-ivory shadow-sm transition hover:bg-mocha-dark focus:ring-2 focus:ring-pista"
            >
              Get started
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
