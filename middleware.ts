import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Mode dégradé : si AUTH_DISABLED_TEMP=true, bypass le middleware
  if (process.env.AUTH_DISABLED_TEMP === 'true') {
    console.log('DEBUG: Mode dégradé activé (AUTH_DISABLED_TEMP)');
    return NextResponse.next();
  }

  // TEMPORAIRE : Désactiver le middleware pour debug
  console.log('DEBUG: Middleware temporairement désactivé pour debug');
  return NextResponse.next();

  // Vérification explicite : seulement pour /app/**
  if (!request.nextUrl.pathname.startsWith('/app')) {
    console.log('DEBUG: Middleware - Route ignorée:', request.nextUrl.pathname);
    return NextResponse.next();
  }

  console.log('DEBUG: Middleware - Route protégée:', request.nextUrl.pathname);

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Vérifier la session
  const { data: { user }, error } = await supabase.auth.getUser()

  console.log('DEBUG: Middleware - User:', !!user, 'Error:', error?.message)

  // Si pas d'utilisateur, rediriger vers /auth
  if (!user || error) {
    console.log('DEBUG: Middleware - Redirecting to /auth')
    return NextResponse.redirect(new URL('/auth', request.url))
  }

  // Ajouter un header pour indiquer que l'utilisateur est authentifié
  response.headers.set('x-user-authenticated', 'true')

  return response
}

export const config = {
  matcher: [
    // Seulement pour les routes /app/** (pas /, pas /auth)
    '/app/(.*)',
  ],
}
