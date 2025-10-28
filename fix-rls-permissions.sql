-- Script pour corriger les permissions RLS
-- Exécuter dans Supabase SQL Editor

-- 1. Désactiver RLS temporairement sur users
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- 2. Vérifier que la table existe et est accessible
SELECT COUNT(*) FROM users;

-- 3. Vérifier que tester_codes existe et est accessible  
SELECT COUNT(*) FROM tester_codes;

-- 4. Si tout fonctionne, réactiver RLS avec les bonnes politiques
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 5. Créer une politique permissive pour les API routes
-- CREATE POLICY "API routes can access users" ON users
-- FOR ALL USING (true);

-- 6. Créer une politique permissive pour tester_codes
-- CREATE POLICY "API routes can access tester_codes" ON tester_codes
-- FOR ALL USING (true);
