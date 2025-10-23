// Script d'urgence pour récupérer les données perdues
// À exécuter dans la console du navigateur sur redakia.com

console.log('🚨 RÉCUPÉRATION D\'URGENCE - Alexandre Terrasse');
console.log('🔍 Fouille complète de la base de données...');

async function emergencyDataRecovery() {
  try {
    // 1. Vérifier la connexion Supabase
    const { createClient } = await import('@supabase/supabase-js');
    const supabaseUrl = 'https://your-project.supabase.co'; // URL de production
    const supabaseKey = 'your-anon-key'; // Clé de production
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    console.log('✅ Connexion Supabase établie');
    
    // 2. Vérifier l'utilisateur connecté
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('❌ Problème d\'authentification:', userError);
      return;
    }
    
    console.log('✅ Utilisateur connecté:', user.email);
    console.log('🆔 User ID:', user.id);
    
    // 3. Fouiller dans la table patients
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
    
    // 4. Fouiller dans la table archives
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
        }
      } else {
        console.log('❌ Alexandre Terrasse non trouvé dans archives');
      }
    }
    
    // 5. Vérifier les logs d'erreur
    console.log('🔍 Vérification des logs...');
    const { data: logs, error: logsError } = await supabase
      .from('patients')
      .select('*')
      .ilike('nom', '%terrasse%');
    
    if (logsError) {
      console.error('❌ Erreur logs:', logsError);
    } else {
      console.log('📋 Logs avec "terrasse":', logs);
    }
    
    // 6. Recherche globale dans toutes les tables
    console.log('🔍 Recherche globale...');
    const tables = ['patients', 'archives', 'protocol_drafts', 'evaluations'];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .eq('user_id', user.id);
        
        if (!error && data) {
          console.log(`📋 Table ${table}:`, data.length, 'entrées');
          
          const alexandreInTable = data.find(item => 
            JSON.stringify(item).toLowerCase().includes('terrasse') ||
            JSON.stringify(item).toLowerCase().includes('alexandre')
          );
          
          if (alexandreInTable) {
            console.log(`✅ ALEXANDRE TROUVÉ DANS ${table.toUpperCase()} !`, alexandreInTable);
          }
        }
      } catch (err) {
        console.log(`⚠️ Table ${table} inaccessible:`, err.message);
      }
    }
    
  } catch (error) {
    console.error('❌ ERREUR CRITIQUE:', error);
  }
}

// Exécuter la récupération
emergencyDataRecovery();

