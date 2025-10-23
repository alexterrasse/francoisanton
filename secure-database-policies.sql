-- SÉCURISATION COMPLÈTE - Prévention de la perte de données
-- À exécuter dans Supabase SQL Editor

-- 1. VÉRIFIER ET CORRIGER LES POLITIQUES RLS
-- Supprimer toutes les politiques existantes pour les recréer proprement
DROP POLICY IF EXISTS "Users can view their own patients" ON patients;
DROP POLICY IF EXISTS "Users can insert their own patients" ON patients;
DROP POLICY IF EXISTS "Users can update their own patients" ON patients;
DROP POLICY IF EXISTS "Users can delete their own patients" ON patients;

-- 2. RECRÉER LES POLITIQUES SÉCURISÉES
-- Politique de lecture - SEULEMENT les patients de l'utilisateur connecté
CREATE POLICY "Users can view their own patients" ON patients
    FOR SELECT USING (auth.uid() = user_id);

-- Politique d'insertion - SEULEMENT pour l'utilisateur connecté
CREATE POLICY "Users can insert their own patients" ON patients
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Politique de mise à jour - SEULEMENT les patients de l'utilisateur connecté
CREATE POLICY "Users can update their own patients" ON patients
    FOR UPDATE USING (auth.uid() = user_id);

-- Politique de suppression - SEULEMENT les patients de l'utilisateur connecté
CREATE POLICY "Users can delete their own patients" ON patients
    FOR DELETE USING (auth.uid() = user_id);

-- 3. S'ASSURER QUE RLS EST ACTIVÉ
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- 4. VÉRIFIER LES AUTRES TABLES
-- Archives
DROP POLICY IF EXISTS "Users can view their own archives" ON archives;
DROP POLICY IF EXISTS "Users can insert their own archives" ON archives;
DROP POLICY IF EXISTS "Users can update their own archives" ON archives;
DROP POLICY IF EXISTS "Users can delete their own archives" ON archives;

CREATE POLICY "Users can view their own archives" ON archives
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own archives" ON archives
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own archives" ON archives
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own archives" ON archives
    FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE archives ENABLE ROW LEVEL SECURITY;

-- 5. VÉRIFIER LES DONNÉES EXISTANTES
SELECT 
    'patients' as table_name,
    COUNT(*) as total_records,
    COUNT(DISTINCT user_id) as unique_users
FROM patients
UNION ALL
SELECT 
    'archives' as table_name,
    COUNT(*) as total_records,
    COUNT(DISTINCT user_id) as unique_users
FROM archives;

-- 6. CRÉER UN INDEX POUR AMÉLIORER LES PERFORMANCES
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_archives_user_id ON archives(user_id);

-- 7. VÉRIFIER QUE TOUT FONCTIONNE
SELECT 'Sécurisation terminée - RLS activé et politiques créées' as status;

