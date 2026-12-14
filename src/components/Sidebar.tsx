/**
 * NoticeHub - Role-Based Sidebar Navigation
 * Assigned Module: Niranjan (UI/Layout Lead)
 * Theme: Warm Ivory (#F5EFE4), Mocha Brown (#6F4E37), Pista Green (#A8BFA0), Beige (#E6D9C5)
 */

import { useEffect } from 'react'
import {
  Archive,
  Bell,
  Briefcase,
  ClipboardList,
  FilePlus2,
  GraduationCap,
  LayoutDashboard,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { UserRole } from '../types/database'

interface SidebarProps {
  role: UserRole
  isOpen: boolean
  onClose: () => void
}

interface NavItem {
  label: string
  to: string
  hash?: string
  icon: typeof LayoutDashboard
}

const STAFF_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/staff', icon: LayoutDashboard },
  { label: 'Manage Notices', to: '/staff', hash: '#manage-notices', icon: ClipboardList },
  { label: 'Create Notice', to: '/staff', hash: '#create-notice', icon: FilePlus2 },
]

const STUDENT_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
  { label: 'Notice Board', to: '/student', hash: '#notice-board', icon: Bell },
  { label: 'Archive', to: '/student', hash: '#notice-archive', icon: Archive },
]

export default function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const location = useLocation()
  const navItems = role === 'staff' ? STAFF_NAV_ITEMS : STUDENT_NAV_ITEMS

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Smoothly scroll to section when hash changes
  useEffect(() => {
    if (!location.hash) return
    const targetId = location.hash.slice(1)
    const element = document.getElementById(targetId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.pathname, location.hash])

  function isItemActive(item: NavItem): boolean {
    if (location.pathname !== item.to) return false
    if (item.hash) {
      return location.hash === item.hash
    }
    return !location.hash
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-6">
      <div>
        {/* Mobile Drawer Header */}
        <div className="mb-6 flex items-center justify-between border-b border-beige pb-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mocha text-warm-ivory shadow-sm">
              <Bell size={16} className="text-champagne" aria-hidden="true" />
            </span>
            <span className="font-serif text-lg font-bold tracking-tight text-espresso">
              Notice<span className="text-mocha">Hub</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-taupe transition hover:bg-soft-sage hover:text-espresso focus:outline-none focus:ring-2 focus:ring-pista"
            aria-label="Close navigation menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Role Section Label */}
        <div className="mb-3 px-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-taupe">
            {role === 'staff' ? (
              <>
                <Briefcase size={12} className="text-champagne" aria-hidden="true" />
                Staff Workspace
              </>
            ) : (
              <>
                <GraduationCap size={13} className="text-mocha" aria-hidden="true" />
                Student Portal
              </>
            )}
          </span>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Sidebar navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isItemActive(item)
            const destination = item.hash ? `${item.to}${item.hash}` : item.to

            return (
              <Link
                key={item.label}
                to={destination}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-pista ${
                  active
                    ? 'bg-mocha text-warm-ivory shadow-sm'
                    : 'text-espresso hover:bg-soft-sage/80 hover:text-mocha'
                }`}
              >
                <Icon
                  size={18}
                  aria-hidden="true"
                  className={`shrink-0 transition-colors ${
                    active ? 'text-champagne' : 'text-taupe group-hover:text-mocha'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Subtle Role Card at Bottom */}
      <div className="mt-6 rounded-2xl border border-beige bg-soft-sage/50 p-4">
        <p className="text-xs font-semibold text-espresso">
          {role === 'staff' ? 'Faculty Publishing' : 'Verified Feed'}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-taupe">
          {role === 'staff'
            ? 'Manage official circulars and departmental announcements.'
            : 'Stay updated with live college notices and schedules.'}
        </p>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className="hidden w-64 shrink-0 border-r border-beige bg-warm-ivory/60 lg:block"
        aria-label="Primary sidebar"
      >
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-espresso/40 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-beige bg-warm-ivory shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Mobile navigation drawer"
        aria-hidden={!isOpen}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
