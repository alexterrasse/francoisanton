-- Ajouter la colonne protocol_type pour distinguer les bilans WISC / WAIS
ALTER TABLE bilans_reference ADD COLUMN IF NOT EXISTS protocol_type TEXT;

