-- Script de réparation des politiques RLS
-- À exécuter dans Supabase SQL Editor

-- 1. Vérifier les politiques actuelles
SELECT * FROM pg_policies WHERE tablename = 'patients';

-- 2. Supprimer et recréer les politiques patients
DROP POLICY IF EXISTS "Users can view their own patients" ON patients;
DROP POLICY IF EXISTS "Users can insert their own patients" ON patients;
DROP POLICY IF EXISTS "Users can update their own patients" ON patients;
DROP POLICY IF EXISTS "Users can delete their own patients" ON patients;

-- 3. Recréer les politiques correctes
CREATE POLICY "Users can view their own patients" ON patients
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own patients" ON patients
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own patients" ON patients
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own patients" ON patients
    FOR DELETE USING (auth.uid() = user_id);

-- 4. Vérifier que RLS est activé
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- 5. Vérifier les données
SELECT COUNT(*) as total_patients FROM patients;
SELECT * FROM patients ORDER BY created_at DESC LIMIT 10;

