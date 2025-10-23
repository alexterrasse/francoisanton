// Script de récupération DIRECTE via l'API
// À exécuter dans la console du navigateur sur redakia.com

console.log('🚨 RÉCUPÉRATION DIRECTE - Alexandre Terrasse');
console.log('🔍 Accès direct à l\'API Supabase...');

async function directAPIRecovery() {
  try {
    // Méthode 1: Utiliser fetch directement vers l'API Supabase
    console.log('🔍 Tentative d\'accès direct à l\'API...');
    
    // Récupérer les variables d'environnement depuis la page
    const supabaseUrl = 'https://your-project.supabase.co'; // À remplacer par votre URL
    const supabaseKey = 'your-anon-key'; // À remplacer par votre clé
    
    console.log('📡 URL Supabase:', supabaseUrl);
    
    // Récupérer le token d'authentification depuis les cookies
    const authToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('sb-'))
      ?.split('=')[1];
    
    if (!authToken) {
      console.log('❌ Token d\'authentification non trouvé');
      console.log('💡 Essayez de vous déconnecter et reconnecter');
      return;
    }
    
    console.log('✅ Token d\'authentification trouvé');
    
    // Headers pour l'API
    const headers = {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    };
    
    // 1. Vérifier l'utilisateur connecté
    console.log('🔍 Vérification de l\'utilisateur...');
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    if (!userResponse.ok) {
      console.error('❌ Erreur authentification:', userResponse.status);
      return;
    }
    
    const userData = await userResponse.json();
    console.log('✅ Utilisateur connecté:', userData.email);
    console.log('🆔 User ID:', userData.id);
    
    // 2. Fouiller dans la table patients
    console.log('🔍 Recherche dans la table patients...');
    const patientsResponse = await fetch(`${supabaseUrl}/rest/v1/patients?user_id=eq.${userData.id}`, {
      headers
    });
    
    if (patientsResponse.ok) {
      const patients = await patientsResponse.json();
      console.log('📋 Patients trouvés:', patients);
      
      const alexandre = patients.find(p => 
        p.nom.toLowerCase().includes('terrasse') || 
        p.prenom.toLowerCase().includes('alexandre')
      );
      
      if (alexandre) {
        console.log('✅ ALEXANDRE TERRASSE TROUVÉ !', alexandre);
      } else {
        console.log('❌ Alexandre Terrasse non trouvé dans patients');
      }
    } else {
      console.error('❌ Erreur patients:', patientsResponse.status);
    }
    
    // 3. Fouiller dans la table archives
    console.log('🔍 Recherche dans la table archives...');
    const archivesResponse = await fetch(`${supabaseUrl}/rest/v1/archives?user_id=eq.${userData.id}`, {
      headers
    });
    
    if (archivesResponse.ok) {
      const archives = await archivesResponse.json();
      console.log('📋 Archives trouvées:', archives);
      
      const alexandreArchive = archives.find(a => 
        a.nom.toLowerCase().includes('terrasse') || 
        a.prenom.toLowerCase().includes('alexandre')
      );
      
      if (alexandreArchive) {
        console.log('✅ ALEXANDRE TERRASSE TROUVÉ DANS ARCHIVES !', alexandreArchive);
        
        // Restaurer depuis les archives
        console.log('🔄 RESTAURATION EN COURS...');
        const restoreResponse = await fetch(`${supabaseUrl}/rest/v1/patients`, {
          method: 'POST',
          headers,
          body: JSON.stringify([{
            nom: alexandreArchive.nom,
            prenom: alexandreArchive.prenom,
            date_naissance: alexandreArchive.date_naissance,
            user_id: userData.id,
            created_at: new Date().toISOString()
          }])
        });
        
        if (restoreResponse.ok) {
          const restored = await restoreResponse.json();
          console.log('🎉 ALEXANDRE TERRASSE RESTAURÉ !', restored);
          alert('🎉 Alexandre Terrasse a été restauré dans vos dossiers patients !');
        } else {
          console.error('❌ Erreur restauration:', restoreResponse.status);
        }
      } else {
        console.log('❌ Alexandre Terrasse non trouvé dans archives');
      }
    } else {
      console.error('❌ Erreur archives:', archivesResponse.status);
    }
    
  } catch (error) {
    console.error('❌ ERREUR CRITIQUE:', error);
    console.log('💡 Essayez de rafraîchir la page et de vous reconnecter');
  }
}

// Exécuter la récupération
directAPIRecovery();

