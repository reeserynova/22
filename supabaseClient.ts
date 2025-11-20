
import { createClient } from '@supabase/supabase-js';

// Safely get environment variables
const getEnvVar = (key: string): string => {
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key] || '';
  }
  return '';
};

// Credentials provided for this instance
const PROVIDED_URL = 'https://yxrcvakcwzxyfbanrvlm.supabase.co';
const PROVIDED_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl4cmN2YWtjd3p4eWZiYW5ydmxtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0MjUwNzQsImV4cCI6MjA3OTAwMTA3NH0.ZyiYaNEIWtmkcU_LAsUT1pVoqSqwiqDPZjwWMbPEfsg';

const envUrl = getEnvVar('SUPABASE_URL');
const envKey = getEnvVar('SUPABASE_KEY');

// Use env vars if available, otherwise use provided credentials
const finalUrl = envUrl || PROVIDED_URL;
const finalKey = envKey || PROVIDED_ANON_KEY;

export const isSupabaseConfigured = 
  finalUrl.length > 0 && 
  finalUrl !== 'https://placeholder.supabase.co' &&
  finalKey.length > 0 && 
  finalKey !== 'placeholder';

const supabaseUrl = isSupabaseConfigured ? finalUrl : 'https://placeholder.supabase.co';
const supabaseAnonKey = isSupabaseConfigured ? finalKey : 'placeholder';

// Configure Supabase client
const options = isSupabaseConfigured 
  ? {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    } 
  : {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      },
      global: {
        // Mock fetch to prevent "Failed to fetch" errors if configuration is missing
        fetch: ((...args: any[]) => {
            console.warn("Supabase is not configured. Network request blocked.");
            return Promise.resolve(new Response(
              JSON.stringify({ error: 'Supabase not configured' }), 
              { 
                status: 500, 
                statusText: 'Supabase Not Configured',
                headers: new Headers({ 'Content-Type': 'application/json' }) 
              }
            ));
        }) as any
      }
    };

export const supabase = createClient(supabaseUrl, supabaseAnonKey, options);
