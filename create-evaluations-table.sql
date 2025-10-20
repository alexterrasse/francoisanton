-- Script SQL pour créer la table des évaluations/bilans
-- À exécuter dans Supabase SQL Editor

-- Créer la table evaluations
CREATE TABLE IF NOT EXISTS evaluations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type_evaluation TEXT NOT NULL DEFAULT 'WISC-V',
  date_evaluation DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activer RLS (Row Level Security)
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;

-- Créer les politiques pour les évaluations
CREATE POLICY "Users can view their own evaluations" ON evaluations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own evaluations" ON evaluations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own evaluations" ON evaluations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own evaluations" ON evaluations
  FOR DELETE USING (auth.uid() = user_id);

-- Vérifier que la table a été créée
SELECT 'Table evaluations créée avec succès!' as message;

