# Désactiver la confirmation d'email dans Supabase

## Problème
Les utilisateurs reçoivent un lien de validation qui les redirige vers l'ancienne interface.

## Solution
Désactiver temporairement la confirmation d'email dans Supabase.

## Étapes

1. **Aller dans Supabase Dashboard**
   - URL: https://supabase.com/dashboard
   - Sélectionner le projet Redakia

2. **Navigation vers Authentication**
   - Menu de gauche → Authentication
   - Onglet "Settings"

3. **Désactiver la confirmation d'email**
   - Section "User Signups"
   - Décocher "Enable email confirmations"
   - Cliquer "Save"

4. **Alternative : Configurer l'URL de redirection**
   - Section "URL Configuration"
   - Site URL: `https://redakia.com`
   - Redirect URLs: 
     - `https://redakia.com/auth/confirm`
     - `https://redakia.com/auth/callback`
     - `http://localhost:3000/auth/confirm` (pour le dev)

## Résultat attendu
- Les nouveaux comptes sont créés sans confirmation d'email
- Les utilisateurs peuvent se connecter immédiatement
- Plus de redirection vers l'ancienne interface

## Réactivation ultérieure
Une fois les tests terminés, réactiver la confirmation d'email et configurer correctement les URLs de redirection.
