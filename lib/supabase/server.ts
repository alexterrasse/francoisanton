import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  // Debug: Log des cookies reçus
  const allCookies = cookieStore.getAll();
  console.log('DEBUG: createClient - Cookies reçus:', allCookies.map(c => c.name));

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              console.log(`DEBUG: createClient - Setting cookie: ${name}=${value}`);
              cookieStore.set(name, value, options)
            })
          } catch (e) {
            console.error('DEBUG: createClient - Error setting cookies in Server Component:', e);
          }
        },
      },
    }
  )
}

// Client avec service role pour les API routes
export async function createServiceClient() {
  const { createClient: createSupabaseClient } = await import('@supabase/supabase-js')
  
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}
