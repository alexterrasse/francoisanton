-- Table pour stocker les préférences utilisateur pour la personnalisation du prompt IA
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    preference_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);

-- Index pour optimiser les requêtes par utilisateur
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_active ON user_preferences(is_active);

-- RLS (Row Level Security) pour s'assurer que chaque utilisateur ne voit que ses propres préférences
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Politique RLS : les utilisateurs ne peuvent voir que leurs propres préférences
CREATE POLICY "Users can view their own preferences" ON user_preferences
    FOR SELECT USING (auth.uid() = user_id);

-- Politique RLS : les utilisateurs peuvent insérer leurs propres préférences
CREATE POLICY "Users can insert their own preferences" ON user_preferences
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Politique RLS : les utilisateurs peuvent modifier leurs propres préférences
CREATE POLICY "Users can update their own preferences" ON user_preferences
    FOR UPDATE USING (auth.uid() = user_id);

-- Politique RLS : les utilisateurs peuvent supprimer leurs propres préférences
CREATE POLICY "Users can delete their own preferences" ON user_preferences
    FOR DELETE USING (auth.uid() = user_id);

-- Commentaire sur la table
COMMENT ON TABLE user_preferences IS 'Stocke les préférences de personnalisation du prompt IA pour chaque utilisateur';
COMMENT ON COLUMN user_preferences.preference_text IS 'Texte de la préférence utilisateur (ex: "éviter le mot neuropsychologique", "conclusion plus courte")';
COMMENT ON COLUMN user_preferences.is_active IS 'Indique si la préférence est active (pour désactiver sans supprimer)';
