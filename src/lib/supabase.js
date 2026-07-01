import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️ Supabase-Umgebungsvariablen fehlen. Bitte .env Datei anlegen (siehe .env.example).'
  )
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')
