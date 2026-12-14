import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Without keys the site runs in preview mode: browsing works, accounts and payments are off
export const supabase = url && key ? createClient(url, key) : null
