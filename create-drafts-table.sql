-- Table pour stocker les brouillons de protocoles
CREATE TABLE IF NOT EXISTS protocol_drafts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  protocol_type VARCHAR(50) NOT NULL, -- 'wisc', 'wais', etc.
  data JSONB NOT NULL, -- Données du protocole en JSON
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_protocol_drafts_patient ON protocol_drafts(patient_id);
CREATE INDEX IF NOT EXISTS idx_protocol_drafts_user ON protocol_drafts(user_id);
CREATE INDEX IF NOT EXISTS idx_protocol_drafts_type ON protocol_drafts(protocol_type);

-- RLS (Row Level Security)
ALTER TABLE protocol_drafts ENABLE ROW LEVEL SECURITY;

-- Politique : les utilisateurs ne peuvent voir que leurs propres brouillons
CREATE POLICY "Users can view their own drafts" ON protocol_drafts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own drafts" ON protocol_drafts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own drafts" ON protocol_drafts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own drafts" ON protocol_drafts
  FOR DELETE USING (auth.uid() = user_id);
