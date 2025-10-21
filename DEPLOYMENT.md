# Guide de Déploiement - Application REDAC

## 🚀 Déploiement sur Vercel (Recommandé)

### Étape 1 : Configuration des variables d'environnement

1. Créez un fichier `.env.local` dans le répertoire racine avec :
```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anonyme_supabase
```

### Étape 2 : Déploiement sur Vercel

1. **Installez Vercel CLI** :
```bash
npm i -g vercel
```

2. **Connectez-vous à Vercel** :
```bash
vercel login
```

3. **Déployez l'application** :
```bash
vercel
```

4. **Configurez les variables d'environnement sur Vercel** :
   - Allez sur https://vercel.com/dashboard
   - Sélectionnez votre projet
   - Allez dans Settings > Environment Variables
   - Ajoutez les mêmes variables que dans votre `.env.local`

### Étape 3 : Configuration Supabase pour la production

1. **Activez l'authentification par email** dans votre dashboard Supabase
2. **Configurez les URL autorisées** :
   - Ajoutez votre URL Vercel (ex: https://votre-app.vercel.app)
   - Ajoutez http://localhost:3000 pour le développement local

3. **Activez l'inscription publique** :
   - Dans Authentication > Settings
   - Activez "Enable email confirmations" si nécessaire
   - Configurez les templates d'email

### Étape 4 : Test de l'application

Une fois déployée, votre application sera accessible à l'URL fournie par Vercel.

## 🌐 Alternatives de déploiement

### Netlify
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=out
```

### Railway
```bash
npm install -g @railway/cli
railway login
railway deploy
```

## 🔧 Optimisations pour la production

1. **Optimisez les images** avec Next.js Image
2. **Activez la compression** dans next.config.ts
3. **Configurez le cache** pour les performances
4. **Utilisez un CDN** pour les assets statiques

## 📱 Accessibilité mobile

Votre application Next.js est déjà responsive grâce à Tailwind CSS.


