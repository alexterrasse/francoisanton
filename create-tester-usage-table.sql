-- Créer la table tester_usage
CREATE TABLE IF NOT EXISTS tester_usage (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code_id UUID REFERENCES tester_codes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  activated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  page_activated TEXT,
  user_agent TEXT,
  CONSTRAINT unique_user_code UNIQUE (code_id, user_id)
);

-- Activer RLS pour tester_usage
ALTER TABLE tester_usage ENABLE ROW LEVEL SECURITY;

-- Politique pour les admins : peuvent tout faire sur l'utilisation des codes
CREATE POLICY "Admins can manage all tester usage" ON tester_usage
  FOR ALL USING (auth.uid() IN (SELECT id FROM auth.users WHERE email = 'alexandreterrasse.france@gmail.com')) WITH CHECK (auth.uid() IN (SELECT id FROM auth.users WHERE email = 'alexandreterrasse.france@gmail.com'));

-- Politique pour les utilisateurs : peuvent voir leur propre utilisation
CREATE POLICY "Users can view their own tester usage" ON tester_usage
  FOR SELECT USING (auth.uid() = user_id);
