-- Configuration Supabase Storage pour les bilans de référence
-- À exécuter dans l'éditeur SQL de Supabase

-- Créer le bucket pour les bilans de référence
INSERT INTO storage.buckets (id, name, public)
VALUES ('bilans-reference', 'bilans-reference', false)
ON CONFLICT (id) DO NOTHING;

-- Politique RLS pour que chaque utilisateur ne voit que ses fichiers
CREATE POLICY "Users can view their own reference documents" ON storage.objects
FOR SELECT USING (
  bucket_id = 'bilans-reference' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can upload their own reference documents" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'bilans-reference' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own reference documents" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'bilans-reference' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own reference documents" ON storage.objects
FOR DELETE USING (
  bucket_id = 'bilans-reference' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Table pour tracker les métadonnées des fichiers
CREATE TABLE IF NOT EXISTS bilans_reference (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  description TEXT
);

-- RLS pour la table des métadonnées
ALTER TABLE bilans_reference ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own reference files metadata" ON bilans_reference
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reference files metadata" ON bilans_reference
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reference files metadata" ON bilans_reference
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reference files metadata" ON bilans_reference
FOR DELETE USING (auth.uid() = user_id);
