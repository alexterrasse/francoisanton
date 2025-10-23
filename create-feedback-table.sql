-- Créer la table feedback
CREATE TABLE IF NOT EXISTS feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  message TEXT NOT NULL,
  user_id TEXT NOT NULL,
  page_url TEXT NOT NULL,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'closed')),
  admin_notes TEXT,
  created_at_admin TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Créer un index pour les performances
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);

-- Activer RLS (Row Level Security)
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Politique RLS : les utilisateurs peuvent voir leurs propres feedbacks
CREATE POLICY "Users can view their own feedback" ON feedback
  FOR SELECT USING (auth.uid()::text = user_id);

-- Politique RLS : les utilisateurs peuvent insérer leurs propres feedbacks
CREATE POLICY "Users can insert their own feedback" ON feedback
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Politique RLS : les utilisateurs peuvent modifier leurs propres feedbacks (pour le statut)
CREATE POLICY "Users can update their own feedback" ON feedback
  FOR UPDATE USING (auth.uid()::text = user_id);

-- Commentaires sur la table
COMMENT ON TABLE feedback IS 'Table pour stocker les feedbacks des utilisateurs';
COMMENT ON COLUMN feedback.message IS 'Message de feedback de l\'utilisateur';
COMMENT ON COLUMN feedback.user_id IS 'ID de l\'utilisateur qui a envoyé le feedback';
COMMENT ON COLUMN feedback.page_url IS 'URL de la page d\'où le feedback a été envoyé';
COMMENT ON COLUMN feedback.user_agent IS 'User agent du navigateur';
COMMENT ON COLUMN feedback.status IS 'Statut du feedback: new, read, replied, closed';
COMMENT ON COLUMN feedback.admin_notes IS 'Notes internes de l\'administrateur';

