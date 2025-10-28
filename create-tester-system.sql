-- Créer la table tester_codes pour gérer les codes d'invitation
CREATE TABLE IF NOT EXISTS tester_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL, -- Nom du testeur
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  usage_count INTEGER DEFAULT 0,
  max_uses INTEGER, -- NULL = illimité
  notes TEXT
);

-- Créer un index pour les performances
CREATE INDEX IF NOT EXISTS idx_tester_codes_code ON tester_codes(code);
CREATE INDEX IF NOT EXISTS idx_tester_codes_active ON tester_codes(is_active);
CREATE INDEX IF NOT EXISTS idx_tester_codes_expires ON tester_codes(expires_at);

-- Activer RLS
ALTER TABLE tester_codes ENABLE ROW LEVEL SECURITY;

-- Politique RLS : seuls les admins peuvent voir/gérer les codes
CREATE POLICY "Admins can manage tester codes" ON tester_codes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.email = 'alexandreterrasse.france@gmail.com'
    )
  );

-- Ajouter les colonnes testeur à la table users (si elle n'existe pas déjà)
DO $$ 
BEGIN
  -- Ajouter is_tester si elle n'existe pas
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'users' AND column_name = 'is_tester') THEN
    ALTER TABLE users ADD COLUMN is_tester BOOLEAN DEFAULT false;
  END IF;
  
  -- Ajouter tester_code_id si elle n'existe pas
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'users' AND column_name = 'tester_code_id') THEN
    ALTER TABLE users ADD COLUMN tester_code_id UUID REFERENCES tester_codes(id);
  END IF;
  
  -- Ajouter tester_activated_at si elle n'existe pas
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'users' AND column_name = 'tester_activated_at') THEN
    ALTER TABLE users ADD COLUMN tester_activated_at TIMESTAMP WITH TIME ZONE;
  END IF;
  
  -- Ajouter tester_expires_at si elle n'existe pas
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'users' AND column_name = 'tester_expires_at') THEN
    ALTER TABLE users ADD COLUMN tester_expires_at TIMESTAMP WITH TIME ZONE;
  END IF;
END $$;

-- Créer la table tester_usage pour tracker l'utilisation des codes
CREATE TABLE IF NOT EXISTS tester_usage (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tester_code_id UUID REFERENCES tester_codes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_email VARCHAR(255),
  user_name VARCHAR(255),
  ip_address INET,
  user_agent TEXT
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_tester_usage_code ON tester_usage(tester_code_id);
CREATE INDEX IF NOT EXISTS idx_tester_usage_user ON tester_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_tester_usage_date ON tester_usage(used_at);

-- Activer RLS
ALTER TABLE tester_usage ENABLE ROW LEVEL SECURITY;

-- Politique RLS : les utilisateurs peuvent voir leurs propres utilisations
CREATE POLICY "Users can view their own tester usage" ON tester_usage
  FOR SELECT USING (auth.uid() = user_id);

-- Politique RLS : les admins peuvent voir toutes les utilisations
CREATE POLICY "Admins can view all tester usage" ON tester_usage
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.email = 'alexandreterrasse.france@gmail.com'
    )
  );

-- Fonction pour valider un code testeur
CREATE OR REPLACE FUNCTION validate_tester_code(code_to_validate VARCHAR(50))
RETURNS JSON AS $$
DECLARE
  code_record RECORD;
  result JSON;
BEGIN
  -- Chercher le code
  SELECT * INTO code_record 
  FROM tester_codes 
  WHERE code = code_to_validate 
  AND is_active = true 
  AND (expires_at IS NULL OR expires_at > NOW());
  
  IF NOT FOUND THEN
    RETURN json_build_object(
      'valid', false,
      'error', 'Code invalide ou expiré'
    );
  END IF;
  
  -- Vérifier les limites d'utilisation
  IF code_record.max_uses IS NOT NULL AND code_record.usage_count >= code_record.max_uses THEN
    RETURN json_build_object(
      'valid', false,
      'error', 'Code épuisé'
    );
  END IF;
  
  RETURN json_build_object(
    'valid', true,
    'code_id', code_record.id,
    'name', code_record.name,
    'expires_at', code_record.expires_at
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour activer un code testeur pour un utilisateur
CREATE OR REPLACE FUNCTION activate_tester_code(
  code_to_activate VARCHAR(50),
  user_email_param VARCHAR(255) DEFAULT NULL,
  user_name_param VARCHAR(255) DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  validation_result JSON;
  code_record RECORD;
  user_record RECORD;
BEGIN
  -- Valider le code
  SELECT validate_tester_code(code_to_activate) INTO validation_result;
  
  IF (validation_result->>'valid')::boolean = false THEN
    RETURN validation_result;
  END IF;
  
  -- Récupérer les infos du code
  SELECT * INTO code_record 
  FROM tester_codes 
  WHERE code = code_to_activate;
  
  -- Récupérer l'utilisateur actuel
  SELECT * INTO user_record 
  FROM auth.users 
  WHERE id = auth.uid();
  
  -- Mettre à jour l'utilisateur
  UPDATE users SET
    is_tester = true,
    tester_code_id = code_record.id,
    tester_activated_at = NOW(),
    tester_expires_at = code_record.expires_at
  WHERE id = auth.uid();
  
  -- Incrémenter le compteur d'utilisation
  UPDATE tester_codes SET
    usage_count = usage_count + 1
  WHERE id = code_record.id;
  
  -- Enregistrer l'utilisation
  INSERT INTO tester_usage (
    tester_code_id, 
    user_id, 
    user_email, 
    user_name
  ) VALUES (
    code_record.id,
    auth.uid(),
    COALESCE(user_email_param, user_record.email),
    COALESCE(user_name_param, user_record.raw_user_meta_data->>'full_name')
  );
  
  RETURN json_build_object(
    'success', true,
    'message', 'Code activé avec succès',
    'expires_at', code_record.expires_at
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
