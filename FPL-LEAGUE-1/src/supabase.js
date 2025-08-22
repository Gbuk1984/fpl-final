
import { createClient } from '@supabase/supabase-js'

// Supabase project credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wuihpgqdyauilpyxrsjl.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1aWhwZ3FkeWF1aWxweXhyc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2MjU1NjksImV4cCI6MjA3MTIwMTU2OX0.RWKveqDw4UNsWqef-byMALGJT23SIzqIyTcoIBV4sYA'

export const supabase = createClient(supabaseUrl, supabaseKey)
