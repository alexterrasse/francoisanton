// Script de récupération d'urgence CORRIGÉ
// À exécuter dans la console du navigateur sur redakia.com

console.log('🚨 RÉCUPÉRATION D\'URGENCE - Alexandre Terrasse (VERSION CORRIGÉE)');
console.log('🔍 Fouille complète de la base de données...');

async function emergencyDataRecoveryFixed() {
  try {
    // Utiliser l'instance Supabase déjà chargée sur la page
    console.log('🔍 Recherche de l\'instance Supabase...');
    
    // Méthode 1: Utiliser window.supabase si disponible
    if (window.supabase) {
      console.log('✅ Supabase trouvé via window.supabase');
      const supabase = window.supabase;
      
      // Vérifier l'utilisateur
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('❌ Problème d\'authentification:', userError);
        return;
      }
      
      console.log('✅ Utilisateur connecté:', user.email);
      console.log('🆔 User ID:', user.id);
      
      // Fouiller dans patients
      console.log('🔍 Recherche dans la table patients...');
      const { data: patients, error: patientsError } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', user.id);
      
      if (patientsError) {
        console.error('❌ Erreur patients:', patientsError);
      } else {
        console.log('📋 Patients trouvés:', patients);
        console.log('🔍 Recherche de "Alexandre Terrasse"...');
        
        const alexandre = patients.find(p => 
          p.nom.toLowerCase().includes('terrasse') || 
          p.prenom.toLowerCase().includes('alexandre')
        );
        
        if (alexandre) {
          console.log('✅ ALEXANDRE TERRASSE TROUVÉ !', alexandre);
        } else {
          console.log('❌ Alexandre Terrasse non trouvé dans patients');
        }
      }
      
      // Fouiller dans archives
      console.log('🔍 Recherche dans la table archives...');
      const { data: archives, error: archivesError } = await supabase
        .from('archives')
        .select('*')
        .eq('user_id', user.id);
      
      if (archivesError) {
        console.error('❌ Erreur archives:', archivesError);
      } else {
        console.log('📋 Archives trouvées:', archives);
        console.log('🔍 Recherche de "Alexandre Terrasse" dans archives...');
        
        const alexandreArchive = archives.find(a => 
          a.nom.toLowerCase().includes('terrasse') || 
          a.prenom.toLowerCase().includes('alexandre')
        );
        
        if (alexandreArchive) {
          console.log('✅ ALEXANDRE TERRASSE TROUVÉ DANS ARCHIVES !', alexandreArchive);
          
          // Restaurer depuis les archives
          console.log('🔄 RESTAURATION EN COURS...');
          const { data: restoredPatient, error: restoreError } = await supabase
            .from('patients')
            .insert([{
              nom: alexandreArchive.nom,
              prenom: alexandreArchive.prenom,
              date_naissance: alexandreArchive.date_naissance,
              user_id: user.id,
              created_at: new Date().toISOString()
            }])
            .select();
          
          if (restoreError) {
            console.error('❌ Erreur restauration:', restoreError);
          } else {
            console.log('🎉 ALEXANDRE TERRASSE RESTAURÉ !', restoredPatient);
            alert('🎉 Alexandre Terrasse a été restauré dans vos dossiers patients !');
          }
        } else {
          console.log('❌ Alexandre Terrasse non trouvé dans archives');
        }
      }
      
    } else {
      console.log('❌ Supabase non trouvé via window.supabase');
      console.log('🔍 Tentative de récupération via les variables globales...');
      
      // Méthode 2: Chercher dans les variables globales
      const globalSupabase = window.__SUPABASE__ || window.supabaseClient || window.supabase;
      if (globalSupabase) {
        console.log('✅ Supabase trouvé via variables globales');
        // Répéter la même logique...
      } else {
        console.log('❌ Aucune instance Supabase trouvée');
        console.log('💡 Essayez de rafraîchir la page et de vous reconnecter');
      }
    }
    
  } catch (error) {
    console.error('❌ ERREUR CRITIQUE:', error);
    console.log('💡 Essayez de rafraîchir la page et de vous reconnecter');
  }
}

// Exécuter la récupération
emergencyDataRecoveryFixed();

