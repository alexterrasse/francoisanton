# Configurer redakia.com sur Vercel

1. Va sur https://vercel.com/dashboard
2. Clique sur ton projet "redac"
3. Va dans "Settings" > "Domains"
4. Clique sur "Add Domain"
5. Entre "redakia.com"
6. Suis les instructions pour configurer les DNS

Les DNS à configurer :
- Type: CNAME
- Name: @
- Value: cname.vercel-dns.com

OU

- Type: A
- Name: @
- Value: 76.76.21.21 (IPv4 de Vercel)
