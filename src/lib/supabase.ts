import { createClient } from '@supabase/supabase-js';

// Supabase project configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env.local file.\n' +
    'Required variables:\n' +
    '  - VITE_SUPABASE_URL\n' +
    '  - VITE_SUPABASE_ANON_KEY\n\n' +
    'Get these from: https://supabase.com/dashboard/project/_/settings/api'
  );
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false, // We'll add auth later if needed
  },
});

// Database types (matching our schema)
export interface DbPerson {
  id: string;
  name: string;
  company: string;
  occasion: string;
  is_me: boolean;
  created_at?: string;
  user_id?: string;
}

export interface DbConnection {
  id: string;
  source_id: string;
  target_id: string;
  created_at?: string;
  user_id?: string;
}
