# CONFIGURER SUPABASE POUR VERCEL :

1. Va sur: https://supabase.com/dashboard
2. Sélectionne ton projet "redac"
3. Va dans "Settings" (Paramètres) → "API" 
4. Descends jusqu'à "URL Configuration"
5. Dans "Site URL", ajoute:
   https://redac-3scjzt70y-alexandre-terrasses-projects.vercel.app

6. Dans "Additional redirect URLs", ajoute aussi:
   https://redac-3scjzt70y-alexandre-terrasses-projects.vercel.app/**/*

7. Cliques sur "Save" (Enregistrer)

C'est la configuration Supabase qui bloque l'accès depuis Vercel !
