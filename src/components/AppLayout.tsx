/**
 * NoticeHub - Core Application Layout
 * Assigned Module: Niranjan (UI/Layout Lead)
 * Theme: Warm Ivory (#F5EFE4) & Espresso (#33251C)
 */

import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-warm-ivory text-espresso flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
