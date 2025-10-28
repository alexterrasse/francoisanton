# AJOUTER CES VARIABLES SUR VERCEL :

Va sur: https://vercel.com/dashboard

1. Sélectionne ton projet "redac"
2. Settings → Environment Variables
3. Ajoute ces variables UNE PAR UNE :

NEXT_PUBLIC_SUPABASE_URL=https://cekvlicpakiukduexmhx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNla3ZsaWNwYWtpdWtkdWV4bWh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzNjA3MjgsImV4cCI6MjA3NTkzNjcyOH0.dpxTObpJHXFsG-dQUsv_NeJ-TIt0oUQ8FQTB9Yub_Wg

SUPABASE_SERVICE_ROLE_KEY=[ton service role key]
RESEND_API_KEY=[ton resend key]
STRIPE_SECRET_KEY=[ton stripe secret key]
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=[ton stripe public key]
STRIPE_WEBHOOK_SECRET=[ton webhook secret]
NEXT_PUBLIC_SITE_URL=https://redac-llsn7ktzj-alexandre-terrasses-projects.vercel.app

4. IMPORTANT: Coches "Production" pour chaque variable
5. Cliques sur "Save"
6. Redéploie: npx vercel --prod
