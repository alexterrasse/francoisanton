-- Script pour créer le code testeur TESTEURPSY
-- À exécuter dans Supabase SQL Editor

-- Désactiver tous les codes testeurs existants (optionnel)
UPDATE tester_codes SET is_active = FALSE;

-- Créer le code TESTEURPSY
INSERT INTO tester_codes (name, code, expires_at, max_uses, current_uses, is_active)
VALUES (
  'Code Testeur Psychologue',
  'TESTEURPSY',
  NOW() + INTERVAL '1 year', -- Expire dans 1 an
  999999, -- Nombre d'utilisations illimité (très grand nombre)
  0,
  TRUE
)
ON CONFLICT (code) 
DO UPDATE SET 
  is_active = TRUE,
  expires_at = NOW() + INTERVAL '1 year',
  current_uses = 0;

-- Vérifier que le code a été créé
SELECT * FROM tester_codes WHERE code = 'TESTEURPSY';

