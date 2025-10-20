-- Script SQL pour créer la table patient_archives
-- À exécuter dans Supabase SQL Editor

-- Créer la table patient_archives
CREATE TABLE IF NOT EXISTS patient_archives (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  prenom TEXT NOT NULL,
  date_naissance DATE NOT NULL,
  original_created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  archived_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activer RLS (Row Level Security) pour les archives
ALTER TABLE patient_archives ENABLE ROW LEVEL SECURITY;

-- Créer les politiques pour les archives
CREATE POLICY "Users can view their own archived patients" ON patient_archives
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own archived patients" ON patient_archives
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own archived patients" ON patient_archives
  FOR DELETE USING (auth.uid() = user_id);

-- Vérifier que la table a été créée
SELECT 'Table patient_archives créée avec succès!' as message;

