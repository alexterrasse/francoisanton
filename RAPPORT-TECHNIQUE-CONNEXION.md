# RAPPORT TECHNIQUE - PROBLÈME DE REDIRECTION POST-CONNEXION

## 📋 CONTEXTE DU PROBLÈME

### Application
- **Framework** : Next.js 15.5.4 avec App Router
- **Authentification** : Supabase Auth
- **Déploiement** : Vercel (production)
- **URL de production** : `https://redac-lgfil85lq-alexandre-terrasses-projects.vercel.app`

### Symptôme principal
- **Connexion réussie** : L'authentification Supabase fonctionne (message "Connexion réussie !" affiché)
- **Redirection échouée** : L'utilisateur reste bloqué sur `/auth` au lieu d'être redirigé vers `/app`
- **Environnement** : Problème uniquement en production (Vercel), fonctionne en local

## 🔍 DIAGNOSTIC DÉTAILLÉ

### Configuration Supabase
```env
NEXT_PUBLIC_SUPABASE_URL=https://[project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[anon-key]
```

**URLs de redirection configurées dans Supabase :**
- `http://localhost:3000/auth/reset/confirm`
- `http://localhost:3000/auth/callback`
- `https://redac-jade.vercel.app/auth/callback`
- `https://redac-jade.vercel.app/app`

### Architecture de l'authentification

#### 1. Page de connexion (`/app/auth/page.tsx`)
```typescript
const handleLogin = async (e: React.FormEvent) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    setError(error.message);
    return;
  }

  setSuccess("Connexion réussie !");
  setLoading(false);
  
  // Tentatives de redirection (voir section "Solutions tentées")
};
```

#### 2. Middleware (`/middleware.ts`)
```typescript
export async function middleware(request: NextRequest) {
  const supabase = createServerClient(/* ... */);
  const { data: { user } } = await supabase.auth.getUser();
  
  const isAuthRoute = request.nextUrl.pathname.startsWith('/auth');
  const isAppRoute = request.nextUrl.pathname.startsWith('/app');

  // Redirection si utilisateur connecté et sur /auth
  if (user && isAuthRoute && !request.nextUrl.pathname.startsWith('/auth/reset')) {
    const url = request.nextUrl.clone();
    url.pathname = '/app';
    return NextResponse.redirect(url);
  }

  // Redirection si utilisateur non connecté et sur /app
  if (!user && isAppRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth';
    return NextResponse.redirect(url);
  }
}
```

#### 3. Client Supabase côté serveur (`/lib/supabase/server.ts`)
```typescript
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(/* ... */);
}
```

## 🚫 SOLUTIONS TENTÉES (TOUTES ÉCHOUÉES)

### 1. Redirection avec Next.js Router
```typescript
import { useRouter } from "next/navigation";
const router = useRouter();
router.push("/app");
```
**Résultat** : Fonctionne en local, échoue en production

### 2. Redirection avec window.location
```typescript
window.location.href = "/app";
```
**Résultat** : Échoue en production (utilisateur reste sur `/auth`)

### 3. Redirection avec délai
```typescript
setTimeout(() => {
  window.location.href = "/app";
}, 1500);
```
**Résultat** : Échoue en production

### 4. Middleware désactivé puis réactivé
- **Désactivé** : `matcher: []` → Pas de changement
- **Réactivé** : `matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']` → Pas de changement

### 5. Configuration Vercel
```json
{
  "regions": ["cdg1"],
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

### 6. Variables d'environnement
- Vérifiées et correctes dans Vercel
- Vérifiées et correctes dans Supabase
- URLs de redirection configurées

## 🔧 CONFIGURATION TECHNIQUE ACTUELLE

### Next.js Config (`next.config.ts`)
```typescript
const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    domains: [],
    formats: ['image/webp', 'image/avif'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        ],
      },
    ];
  },
  serverExternalPackages: ['@supabase/supabase-js'],
};
```

### Package.json
```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "@supabase/ssr": "^0.1.0",
    "next": "15.5.4",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

## 🐛 COMPORTEMENT OBSERVÉ

### En local (fonctionne)
1. Connexion réussie
2. Redirection immédiate vers `/app`
3. Session persistée

### En production (échoue)
1. Connexion réussie ✅
2. Message "Connexion réussie !" affiché ✅
3. Redirection vers `/app` tentée ❌
4. Utilisateur reste sur `/auth` ❌
5. Session non reconnue par le middleware ❌

## 🤔 HYPOTHÈSES

### 1. Problème de timing des cookies
- Les cookies Supabase ne sont pas immédiatement disponibles après la connexion
- Le middleware ne "voit" pas la session utilisateur

### 2. Problème de domaine/URL
- Incohérence entre les URLs configurées dans Supabase et Vercel
- Problème de CORS ou de domaine

### 3. Problème de middleware en production
- Le middleware ne fonctionne pas correctement sur Vercel
- Problème de configuration des edge functions

### 4. Problème de session Supabase
- La session n'est pas correctement établie en production
- Problème de configuration des cookies de session

## 📊 LOGS ET DÉBOGAGE

### Logs Vercel
- Aucune erreur visible dans les logs de déploiement
- Build réussi sans erreurs

### Console navigateur
- Aucune erreur JavaScript visible
- Requêtes Supabase réussies

### Réseau
- Connexion Supabase réussie (200)
- Pas d'erreur de réseau

## 🎯 DEMANDE D'EXPERTISE

**Question principale** : Pourquoi la redirection post-connexion échoue-t-elle uniquement en production sur Vercel, alors qu'elle fonctionne parfaitement en local ?

**Points à investiguer** :
1. Configuration des cookies de session Supabase en production
2. Comportement du middleware Next.js sur Vercel
3. Différences entre environnement local et production Vercel
4. Configuration des edge functions et du middleware
5. Problèmes potentiels de timing ou de race condition

**Fichiers clés à examiner** :
- `/middleware.ts` - Gestion des redirections
- `/app/auth/page.tsx` - Logique de connexion
- `/lib/supabase/server.ts` - Client Supabase serveur
- Configuration Vercel et Supabase

---

**Date du rapport** : $(date)  
**Version Next.js** : 15.5.4  
**Version Supabase** : 2.39.0  
**Plateforme** : Vercel


