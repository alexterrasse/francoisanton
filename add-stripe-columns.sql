-- D'abord créer la table tester_codes
CREATE TABLE IF NOT EXISTS tester_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE,
  max_uses INTEGER DEFAULT 1,
  current_uses INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

-- Activer RLS pour tester_codes
ALTER TABLE tester_codes ENABLE ROW LEVEL SECURITY;

-- Politique pour les admins : peuvent tout faire sur les codes testeurs
CREATE POLICY "Admins can manage all tester codes" ON tester_codes
  FOR ALL USING (auth.uid() IN (SELECT id FROM auth.users WHERE email = 'alexandreterrasse.france@gmail.com')) WITH CHECK (auth.uid() IN (SELECT id FROM auth.users WHERE email = 'alexandreterrasse.france@gmail.com'));

-- Politique pour les utilisateurs : peuvent lire les codes actifs
CREATE POLICY "Users can read active tester codes" ON tester_codes
  FOR SELECT USING (is_active = TRUE);

-- Créer la table users avec les colonnes Stripe
CREATE TABLE IF NOT EXISTS users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  stripe_customer_id TEXT,
  subscription_status TEXT DEFAULT 'inactive' CHECK (subscription_status IN ('inactive', 'active', 'canceled', 'past_due')),
  subscription_start_date TIMESTAMP WITH TIME ZONE,
  subscription_end_date TIMESTAMP WITH TIME ZONE,
  is_tester BOOLEAN DEFAULT FALSE,
  tester_code_id UUID REFERENCES tester_codes(id),
  tester_activated_at TIMESTAMP WITH TIME ZONE,
  tester_expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activer RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Politique pour que les utilisateurs puissent voir et modifier leurs propres données
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Créer un index pour les performances
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer ON users(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_users_subscription_status ON users(subscription_status);

-- Fonction pour créer automatiquement un utilisateur
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger pour créer automatiquement un utilisateur
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
