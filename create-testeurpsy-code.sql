-- Créer le code TESTEURPSY
INSERT INTO tester_codes (name, code, expires_at, max_uses, current_uses, is_active, created_by)
VALUES ('Code Testeur Psy', 'TESTEURPSY', '2025-12-31T23:59:59+00:00', 100, 0, true, null);

-- Vérifier que le code a été créé
SELECT * FROM tester_codes WHERE code = 'TESTEURPSY';
