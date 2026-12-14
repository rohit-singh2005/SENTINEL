import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
// Supabase's new publishable key (sb_publishable_...) replaces the legacy anon key.
// VITE_SUPABASE_ANON_KEY is still read as a fallback for older setups.
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''

if (supabaseKey.startsWith('sb_secret_')) {
  // A secret key bypasses Row Level Security and must never be shipped to the browser
  throw new Error('A Supabase secret key is configured for the browser. Use the publishable key (sb_publishable_...) instead.')
}

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseUrl.includes('your_supabase_url')
)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null
