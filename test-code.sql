-- Créer un code test simple
INSERT INTO tester_codes (code, name, is_active, max_uses, current_uses, expires_at)
VALUES ('TEST123', 'Code Test Simple', true, 100, 0, '2025-12-31 23:59:59');

-- Vérifier les codes existants
SELECT * FROM tester_codes WHERE is_active = true;
