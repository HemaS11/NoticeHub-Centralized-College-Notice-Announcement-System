/**
 * NoticeHub - Navigation Bar Component
 * Assigned Module: Niranjan (UI/Layout Lead)
 * Theme: Warm Ivory (#F5EFE4), Mocha Brown (#6F4E37), Champagne Gold (#C9A66B), Pista Green (#A8BFA0)
 */

import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  Briefcase,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types/database'

interface NavbarProps {
  onMenuToggle?: () => void
  isSidebarOpen?: boolean
}

export default function Navbar({ onMenuToggle, isSidebarOpen = false }: NavbarProps) {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const role: UserRole | null =
    profile?.role ?? (user?.user_metadata?.role as UserRole | undefined) ?? null
  const fullName =
    profile?.full_name ??
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email ??
    'NoticeHub User'
  const email = profile?.email ?? user?.email ?? ''
  const dashboardPath = role === 'staff' ? '/staff' : '/student'

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return

    function handlePointerDown(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [dropdownOpen])

  async function handleSignOut() {
    setDropdownOpen(false)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Error signing out:', err)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-warm-ivory/95 backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Left: Mobile Sidebar Toggle + Brand Logo */}
        <div className="flex min-w-0 items-center gap-2.5">
          {user && onMenuToggle && (
            <button
              type="button"
              onClick={onMenuToggle}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-beige bg-warm-ivory text-espresso shadow-xs transition hover:bg-soft-sage focus:outline-none focus:ring-2 focus:ring-pista lg:hidden"
              aria-label={isSidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Menu size={18} aria-hidden="true" />
              )}
            </button>
          )}

          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-espresso transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-pista rounded-xl"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mocha text-warm-ivory shadow-sm">
              <Bell size={18} className="text-champagne" aria-hidden="true" />
            </span>
            <span className="font-serif text-xl tracking-tight text-espresso">
              Notice<span className="text-mocha">Hub</span>
            </span>
          </Link>
        </div>

        {/* Right Section: User Profile Dropdown or Auth Links */}
        {user ? (
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Role Indicator Pill (hidden on smallest screens, shown in dropdown too) */}
            {role && (
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize sm:inline-flex ${
                  role === 'staff'
                    ? 'border-beige bg-soft-sage text-mocha'
                    : 'border-pista bg-pista/25 text-espresso'
                }`}
              >
                {role === 'staff' ? (
                  <Briefcase size={12} className="text-champagne" aria-hidden="true" />
                ) : (
                  <GraduationCap size={14} className="text-mocha" aria-hidden="true" />
                )}
                <span>{role}</span>
              </span>
            )}

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                aria-label="User profile menu"
                className="flex items-center gap-2 rounded-xl border border-beige bg-warm-ivory px-2.5 py-1.5 text-sm font-medium text-espresso shadow-xs transition hover:bg-soft-sage/70 focus:outline-none focus:ring-2 focus:ring-pista sm:px-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-soft-sage text-mocha">
                  <User size={14} aria-hidden="true" />
                </span>
                <span className="hidden max-w-[140px] truncate text-xs font-semibold sm:inline md:max-w-[180px]">
                  {fullName}
                </span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`text-taupe transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  aria-label="Profile options"
                  className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-beige bg-warm-ivory p-2 shadow-xl shadow-mocha/10 ring-1 ring-mocha/5"
                >
                  {/* User Info Header */}
                  <div className="border-b border-beige px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-espresso">{fullName}</p>
                      {role && (
                        <span className="shrink-0 rounded-full border border-beige bg-soft-sage px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-mocha">
                          {role}
                        </span>
                      )}
                    </div>
                    {email && (
                      <p className="mt-0.5 truncate text-xs text-taupe">{email}</p>
                    )}
                  </div>

                  {/* Menu Actions */}
                  <div className="py-1.5">
                    <Link
                      to={dashboardPath}
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-espresso transition hover:bg-soft-sage hover:text-mocha focus:bg-soft-sage focus:outline-none"
                    >
                      <LayoutDashboard size={15} className="text-taupe" aria-hidden="true" />
                      <span>{role === 'staff' ? 'Staff Dashboard' : 'Student Dashboard'}</span>
                    </Link>
                  </div>

                  <div className="border-t border-beige pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleSignOut()}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-mocha transition hover:bg-soft-sage focus:bg-soft-sage focus:outline-none"
                    >
                      <LogOut size={15} className="text-mocha" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="rounded-xl px-3 py-2 text-xs font-semibold text-taupe transition hover:text-mocha focus:outline-none focus:ring-2 focus:ring-pista"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="rounded-xl bg-mocha px-3.5 py-2 text-xs font-semibold text-warm-ivory shadow-sm transition hover:bg-mocha-dark focus:outline-none focus:ring-2 focus:ring-pista sm:px-4"
            >
              Get started
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
