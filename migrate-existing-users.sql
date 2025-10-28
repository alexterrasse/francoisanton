-- Script pour migrer les utilisateurs existants vers la table users
-- Ce script ajoute tous les utilisateurs de auth.users qui n'ont pas encore d'entrée dans public.users

INSERT INTO public.users (id, email, created_at)
SELECT 
    au.id,
    au.email,
    au.created_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL;

-- Vérifier le résultat
SELECT 
    'Utilisateurs migrés' as status,
    COUNT(*) as count
FROM public.users;
