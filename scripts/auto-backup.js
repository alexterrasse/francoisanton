// Script de sauvegarde automatique des données
// À exécuter périodiquement pour éviter la perte de données

console.log('🛡️ SAUVEGARDE AUTOMATIQUE - Prévention de la perte de données');

async function autoBackup() {
  try {
    const supabaseUrl = 'https://cekvlicpakiukduexmhx.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNla3ZsaWNwYWtpdWtkdWV4bWh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzNjA3MjgsImV4cCI6MjA3NTkzNjcyOH0.dpxTObpJHXFsG-dQUsv_NeJ-TIt0oUQ8FQTB9Yub_Wg';
    
    // Récupérer le token d'authentification
    const authToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('sb-'))
      ?.split('=')[1];
    
    if (!authToken) {
      console.log('❌ Token d\'authentification non trouvé');
      return;
    }
    
    const headers = {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    };
    
    // Vérifier l'utilisateur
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
    
    // Sauvegarder les patients
    const patientsResponse = await fetch(`${supabaseUrl}/rest/v1/patients?user_id=eq.${userData.id}`, {
      headers
    });
    
    if (patientsResponse.ok) {
      const patients = await patientsResponse.json();
      console.log('💾 Sauvegarde des patients:', patients.length, 'enregistrements');
      
      // Stocker dans localStorage comme sauvegarde locale
      localStorage.setItem('redakia_backup_patients', JSON.stringify({
        data: patients,
        timestamp: new Date().toISOString(),
        user_id: userData.id
      }));
      
      console.log('✅ Sauvegarde locale créée');
    }
    
    // Sauvegarder les archives
    const archivesResponse = await fetch(`${supabaseUrl}/rest/v1/archives?user_id=eq.${userData.id}`, {
      headers
    });
    
    if (archivesResponse.ok) {
      const archives = await archivesResponse.json();
      console.log('💾 Sauvegarde des archives:', archives.length, 'enregistrements');
      
      // Stocker dans localStorage comme sauvegarde locale
      localStorage.setItem('redakia_backup_archives', JSON.stringify({
        data: archives,
        timestamp: new Date().toISOString(),
        user_id: userData.id
      }));
      
      console.log('✅ Sauvegarde locale créée');
    }
    
    console.log('🛡️ Sauvegarde automatique terminée');
    
  } catch (error) {
    console.error('❌ Erreur sauvegarde:', error);
  }
}

// Exécuter la sauvegarde
autoBackup();

