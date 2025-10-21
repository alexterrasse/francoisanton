-- Ajouter une colonne content à la table bilans_reference
ALTER TABLE bilans_reference ADD COLUMN IF NOT EXISTS content TEXT;
