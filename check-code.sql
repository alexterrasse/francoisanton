-- Vérifier les codes testeurs existants
SELECT * FROM tester_codes WHERE is_active = true;

-- Vérifier spécifiquement TEST123
SELECT * FROM tester_codes WHERE code = 'TEST123';
