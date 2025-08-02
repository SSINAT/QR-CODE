import { createClient } from "@supabase/supabase-js"

// Ensure these environment variables are set in your Vercel project settings
// SUPABASE_URL and SUPABASE_ANON_KEY are public, so they don't need NEXT_PUBLIC_ prefix
// but it's good practice for client-side usage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Supabase URL or Anon Key is not set. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.",
  )
}

// Client-side Supabase client (singleton pattern)
let supabaseClient: ReturnType<typeof createClient> | null = null

export function getSupabaseClient() {
  if (!supabaseClient) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error("Supabase URL or Anon Key is missing for client-side initialization.")
    }
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
  }
  return supabaseClient
}

// Server-side Supabase client (can be created per request if needed, or as a singleton)
// For server actions/route handlers, it's often better to create a new client per request
// or use a pattern that ensures it's not shared across requests if user-specific auth is involved.
// For simplicity here, we'll use the same public key.
export function createServerSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase URL or Anon Key is missing for server-side initialization.")
  }
  return createClient(supabaseUrl, supabaseAnonKey)
}
