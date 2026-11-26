import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const envUrl = import.meta.env.VITE_SUPABASE_URL
const envAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Helper to check if URL is a valid http/https string
function isValidUrl(url: string | undefined): boolean {
  if (!url) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export const isSupabaseConfigured =
  isValidUrl(envUrl) &&
  Boolean(envAnonKey) &&
  envAnonKey !== 'your_supabase_anon_key' &&
  !envUrl?.includes('your_supabase_project_url')

// Use valid placeholder URL if env is not configured yet to prevent uncaught runtime URL parse crash
const supabaseUrl = isValidUrl(envUrl) ? envUrl : 'https://placeholder.supabase.co'
const supabaseAnonKey = envAnonKey || 'placeholder-anon-key'

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})
