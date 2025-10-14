import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://uxfrclocuvgrvwgizglc.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdqbWl4dW1rdW12a2JiY3BjanBlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk2NjU2NjAsImV4cCI6MjA3NTI0MTY2MH0.ftZIDMionspwuPNQbgHSnanpDZ4tvTttDmXLT5FEhxQ"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
