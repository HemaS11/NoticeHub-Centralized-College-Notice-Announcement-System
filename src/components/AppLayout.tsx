/**
 * NoticeHub - Core Application Layout
 * Assigned Module: Niranjan (UI/Layout Lead)
 * Theme: Warm Ivory (#F5EFE4) & Espresso (#33251C)
 */

import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types/database'
import Footer from './Footer'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const { user, profile } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const role: UserRole =
    profile?.role ?? (user?.user_metadata?.role as UserRole | undefined) ?? 'student'

  return (
    <div className="flex min-h-screen flex-col bg-warm-ivory text-espresso">
      <Navbar
        onMenuToggle={user ? () => setSidebarOpen((prev) => !prev) : undefined}
        isSidebarOpen={sidebarOpen}
      />

      {user ? (
        <div className="flex flex-1">
          <Sidebar
            role={role}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <main className="flex-1">
              <Outlet />
            </main>
            <Footer />
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col">
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>
      )}
    </div>
  )
}
