/**
 * NoticeHub - Application Footer
 * Assigned Module: Niranjan (UI/Layout Lead)
 * Theme: Warm Ivory (#F5EFE4), Espresso (#33251C), Mocha Brown (#6F4E37), Beige (#E6D9C5)
 */

import { Bell } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-beige bg-warm-ivory/90 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2 text-sm font-semibold text-espresso">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-mocha text-warm-ivory">
            <Bell size={13} className="text-champagne" aria-hidden="true" />
          </span>
          <span className="font-serif tracking-tight">
            Notice<span className="text-mocha">Hub</span>
          </span>
          <span className="hidden text-xs font-normal text-taupe sm:inline">
            &middot; Campus Communications
          </span>
        </div>

        <p className="text-xs text-taupe">
          &copy; {CURRENT_YEAR} NoticeHub &mdash; Centralized College Notice &amp; Announcement System.
        </p>
      </div>
    </footer>
  )
}
