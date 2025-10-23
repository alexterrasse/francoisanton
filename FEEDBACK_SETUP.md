# 🎯 Guide d'installation du système de feedback Redakia

## 📋 **Étapes d'installation complètes**

### **1. Créer la table de feedback dans Supabase**

1. Allez dans votre dashboard Supabase
2. Allez dans l'onglet "SQL Editor"
3. Exécutez le contenu du fichier `create-feedback-table.sql`

### **2. Configurer Resend pour l'envoi d'emails**

1. **Créer un compte Resend** :
   - Allez sur [resend.com](https://resend.com)
   - Créez un compte gratuit (3000 emails/mois gratuits)
   - Vérifiez votre email

2. **Générer une clé API** :
   - Dans le dashboard Resend, allez dans "API Keys"
   - Cliquez sur "Create API Key"
   - Donnez un nom (ex: "Redakia Feedback")
   - Copiez la clé générée

3. **Ajouter la clé à votre environnement** :
   - Ajoutez dans votre `.env.local` :
   ```bash
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

### **3. Configurer l'email de réception**

1. **Créer l'adresse email** :
   - Créez `contact@redakia.com` dans votre gestionnaire d'emails
   - Ou configurez une redirection depuis votre hébergeur

2. **Vérifier la réception** :
   - Testez l'envoi d'un feedback
   - Vérifiez que l'email arrive bien à `contact@redakia.com`

### **4. Déployer sur Vercel**

1. **Ajouter la variable d'environnement** :
   - Dans Vercel Dashboard → Settings → Environment Variables
   - Ajoutez `RESEND_API_KEY` avec votre clé Resend

2. **Redéployer** :
   - Push vos changements sur GitHub
   - Vercel redéploiera automatiquement

## 🎯 **Fonctionnalités du système**

### **✅ Ce qui est inclus :**

- **Bulle flottante** : Visible sur toutes les pages
- **Interface élégante** : Design cohérent avec Redakia
- **Collecte automatique** : Page, utilisateur, date, navigateur
- **Envoi par email** : Notification immédiate à contact@redakia.com
- **Stockage en base** : Historique des feedbacks dans Supabase
- **Gratuit** : Utilise Resend (3000 emails/mois gratuits)

### **✅ Informations collectées automatiquement :**

- Message de l'utilisateur
- ID utilisateur (si connecté)
- Page exacte d'où le feedback a été envoyé
- Date et heure précises
- Navigateur et système d'exploitation
- Statut du feedback (nouveau, lu, répondu, fermé)

### **✅ Email de notification :**

- Sujet : `[Redakia Feedback] Nouveau message de [utilisateur]`
- Contenu : Message + toutes les informations contextuelles
- Design : Email HTML professionnel
- Réponse : Vous pouvez répondre directement à l'email

## 🔧 **Personnalisation**

### **Modifier l'email de réception :**
Dans `app/api/feedback/route.ts`, ligne 45 :
```typescript
to: 'contact@redakia.com', // Changez ici
```

### **Modifier le design de la bulle :**
Dans `components/FeedbackBubble.tsx`, personnalisez les classes CSS.

### **Ajouter des champs supplémentaires :**
1. Modifiez l'interface dans `FeedbackBubble.tsx`
2. Ajoutez les colonnes dans `create-feedback-table.sql`
3. Mettez à jour l'API dans `app/api/feedback/route.ts`

## 🚀 **Test du système**

1. **Test local** :
   - Lancez `npm run dev`
   - Cliquez sur la bulle de feedback
   - Envoyez un message de test
   - Vérifiez l'email reçu

2. **Test en production** :
   - Déployez sur Vercel
   - Testez depuis redakia.com
   - Vérifiez la réception des emails

## 📊 **Monitoring**

### **Voir les feedbacks dans Supabase :**
1. Allez dans l'onglet "Table Editor"
2. Sélectionnez la table "feedback"
3. Consultez tous les feedbacks reçus

### **Statistiques disponibles :**
- Nombre total de feedbacks
- Feedback par page
- Feedback par utilisateur
- Tendance temporelle

## 🎯 **Avantages de cette solution**

- ✅ **Gratuite** : Resend offre 3000 emails/mois gratuits
- ✅ **Intégrée** : Pas de redirection externe
- ✅ **Professionnelle** : Emails HTML élégants
- ✅ **Scalable** : Facilement extensible
- ✅ **Fiable** : Utilise des services éprouvés
- ✅ **Sécurisée** : RLS activé sur Supabase

## 🆘 **Dépannage**

### **Email non reçu :**
1. Vérifiez la clé API Resend
2. Vérifiez les logs Vercel
3. Vérifiez le dossier spam

### **Bulle non visible :**
1. Vérifiez que `FeedbackBubble` est dans `layout.tsx`
2. Vérifiez la console pour les erreurs
3. Vérifiez que les styles CSS sont chargés

### **Erreur Supabase :**
1. Vérifiez que la table `feedback` existe
2. Vérifiez les politiques RLS
3. Vérifiez les clés Supabase

---

**🎉 Votre système de feedback est maintenant opérationnel !**

