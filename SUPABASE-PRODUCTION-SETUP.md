# Configuration Supabase pour la Production

## 🔧 Étapes de configuration dans Supabase Dashboard

### 1. Configuration de l'authentification

1. **Allez dans Authentication > Settings**
2. **Site URL** : Ajoutez votre URL de production (ex: https://votre-app.vercel.app)
3. **Redirect URLs** : Ajoutez :
   - `https://votre-app.vercel.app/auth/callback`
   - `https://votre-app.vercel.app/**` (pour les redirections internes)
   - `http://localhost:3000/auth/callback` (pour le développement local)

### 2. Configuration des providers d'authentification

1. **Email** : Activez et configurez
   - Enable email confirmations : OUI (recommandé pour la production)
   - Enable email change confirmations : OUI
   - Minimum password length : 8 (ou plus)

2. **Templates d'email** : Personnalisez si nécessaire
   - Confirm signup
   - Reset password
   - Email change

### 3. Configuration RLS (Row Level Security)

Vérifiez que vos tables ont les bonnes politiques RLS :

```sql
-- Exemple pour une table users
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);
```

### 4. Variables d'environnement à configurer sur Vercel

Dans votre dashboard Vercel, ajoutez ces variables :

```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anonyme
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role (optionnel)
```

### 5. Configuration des domaines autorisés

Dans Supabase > Settings > API :
- Ajoutez votre domaine de production
- Configurez CORS si nécessaire

### 6. Monitoring et logs

Activez les logs dans Supabase pour surveiller :
- Les connexions
- Les erreurs d'authentification
- L'utilisation de l'API

## 🚨 Sécurité en production

1. **Utilisez HTTPS** uniquement
2. **Activez l'authentification par email** avec confirmation
3. **Configurez les politiques RLS** correctement
4. **Surveillez les tentatives de connexion** suspectes
5. **Limitez les taux de requête** si nécessaire

## 🔍 Test de l'application

1. Testez l'inscription d'un nouvel utilisateur
2. Testez la connexion
3. Testez la réinitialisation de mot de passe
4. Vérifiez que les données sont bien sécurisées par RLS


