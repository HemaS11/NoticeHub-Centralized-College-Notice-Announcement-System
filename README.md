# 📢 NoticeHub — Centralized College Notice & Announcement System

A modern, role-based web application for publishing, managing, and browsing verified college notices, exam schedules, circulars, and announcements with instant role-protected access and secure attachments.

Built with **React 19**, **Vite**, **TypeScript**, **Supabase**, and **Tailwind CSS**.

---

## 👥 Team & Module Ownership

| Name | Role | Module & Key Responsibilities |
| :--- | :--- | :--- |
| **Hema** | **Team Lead & Backend/Auth Lead** | Supabase database architecture, Row Level Security (RLS) policies, storage bucket policies, `AuthContext`, session sync, `ProtectedRoute`, type system (`database.ts`). |
| **Niranjan** | **UI & Layout Lead** | Global navigation (`Navbar.tsx`), main frame layout (`AppLayout.tsx`), responsive drawer, active role badges, notification indicators. |
| **Shivani** | **Staff Notice Lead** | Staff Workspace (`StaffDashboard.tsx`), notice creation form, category selector, draft/publish/archive workflows, attachment uploads to Supabase storage. |
| **Ponnanna** | **Student Feed Lead** | Student Notice Board (`StudentDashboard.tsx`), published notice feed, category filtering (Academics, Exams, Placements, Events), keyword search, attachment downloads. |

---

## 🎨 Design System & Color Palette

The entire UI is built with a warm, editorial college palette configured in `src/index.css` via Tailwind CSS theme variables:

| Colour Name | Hex Code | Purpose & Usage in NoticeHub | Tailwind Utility Class |
| :--- | :--- | :--- | :--- |
| **Warm Ivory** | `#F5EFE4` | Main page & layout background | `bg-warm-ivory` |
| **Mocha Brown** | `#6F4E37` | Headings, primary action buttons, brand logo | `bg-mocha`, `text-mocha` |
| **Pista Green** | `#A8BFA0` | Active states, selection rings, status badges | `bg-pista`, `border-pista` |
| **Champagne Gold** | `#C9A66B` | Highlights, feature icons, decorative accents | `text-champagne` |
| **Espresso** | `#33251C` | Primary text, titles, form labels | `text-espresso` |
| **Beige** | `#E6D9C5` | Borders, dividers, card outlines | `border-beige` |
| **Soft Sage** | `#E5EBDD` | Secondary cards, stat tiles, input backgrounds | `bg-soft-sage` |
| **Taupe** | `#817467` | Secondary text, subtitles, placeholders | `text-taupe` |

---

## 🗂️ Project Structure

```text
NoticeHub/
├── .env.example              # Template for Supabase environment keys
├── .env                      # Local environment keys (git-ignored)
├── index.html                # Entry HTML
├── vite.config.ts            # Vite + Tailwind CSS v4 configuration
├── supabase/
│   └── schema.sql            # Complete PostgreSQL schema, triggers, RLS, and storage policies
└── src/
    ├── App.tsx               # Root routes, BrowserRouter, AuthProvider, protected routes
    ├── main.tsx              # React DOM mounting
    ├── index.css             # Tailwind CSS & global styles
    ├── types/
    │   └── database.ts       # Typed UserRole, NoticeStatus, Profile, Notice, Database interfaces
    ├── lib/
    │   └── supabase.ts       # Typed Supabase client with graceful fallback handling
    ├── context/
    │   └── AuthContext.tsx   # Session management, signIn, signUp, signOut, profile sync
    ├── components/
    │   ├── AppLayout.tsx     # Frame layout (Niranjan)
    │   ├── Navbar.tsx        # Navigation bar with role badge & logout (Niranjan)
    │   └── ProtectedRoute.tsx# Role-based route guard ('staff' vs 'student')
    └── pages/
        ├── auth/
        │   ├── LoginPage.tsx # Split-screen login with error handling & role redirection
        │   └── SignupPage.tsx# Student / Staff registration with metadata sync
        ├── staff/
        │   └── StaffDashboard.tsx # Notice creation & management console (Shivani)
        └── student/
            └── StudentDashboard.tsx # Filterable notice feed & circulars (Ponnanna)
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v20+)
- **npm** or **pnpm**

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/HemaS11/NoticeHub-Centralized-College-Notice-Announcement-System.git
cd NoticeHub-Centralized-College-Notice-Announcement-System

# Install dependencies
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update `.env` with your Supabase project credentials:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Supabase Database & Storage Setup
1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to the **SQL Editor** (`/sql`).
3. Copy and run the entire contents of `supabase/schema.sql`.
4. This automatically provisions:
   - `public.profiles` table with automatic signup trigger (`handle_new_user()`)
   - `public.notices` table with foreign keys and timestamps
   - Row Level Security (RLS) policies:
     - **Students:** Can read only `published` notices.
     - **Staff:** Can create, edit, archive, and delete notices.
   - Storage bucket `notice-attachments` (public read, staff upload/delete).

### 5. Running Locally
```bash
# Start Vite development server
npm run dev
```
Open `http://localhost:5173` in your browser.

### 6. Production Build & Linting
```bash
# TypeScript type-check and Vite production bundle
npm run build

# Run Oxlint
npm run lint
```

---

## 🛡️ Role-Based Access Control (RBAC) Flow

```text
Visitor ──> / ──> [HomeRedirect]
                    │
                    ├── Not logged in ──> /login
                    │
                    ├── Role: 'student' ──> /student (Student Notice Feed)
                    │
                    └── Role: 'staff'   ──> /staff   (Faculty Notice Console)
```

- If a student tries to manually browse to `/staff`, `ProtectedRoute` intercepts and redirects them back to `/student`.
- If a staff member tries to manually browse to `/student`, `ProtectedRoute` intercepts and redirects them back to `/staff`.
