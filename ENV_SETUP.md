# Configuration des variables d'environnement

## Variables nécessaires pour le système de feedback

Ajoutez ces variables à votre fichier `.env.local` :

```bash
# Resend (pour l'envoi d'emails de feedback)
RESEND_API_KEY=your_resend_api_key_here
```

## Configuration Resend

1. Allez sur [resend.com](https://resend.com)
2. Créez un compte gratuit (3000 emails/mois gratuits)
3. Générez une clé API
4. Ajoutez-la à votre `.env.local`

## Configuration email

L'email de feedback sera envoyé à : `contact@redakia.com`

Assurez-vous que cette adresse email existe et est configurée pour recevoir les emails.

