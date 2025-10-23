// Script simple pour ajouter des données de test
// À exécuter dans la console du navigateur sur localhost:3006

console.log('🚀 Ajout de données de test...');

// 1. Créer un compte de test
async function createTestAccount() {
  const { createClient } = await import('@supabase/supabase-js');
  
  const supabaseUrl = 'http://localhost:54321'; // URL Supabase locale
  const supabaseKey = 'your-anon-key'; // Clé anon locale
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  // Créer un utilisateur de test
  const { data, error } = await supabase.auth.signUp({
    email: 'test@redakia.com',
    password: 'test123456'
  });
  
  if (error) {
    console.error('Erreur création compte:', error);
    return null;
  }
  
  console.log('✅ Compte de test créé');
  return supabase;
}

// 2. Ajouter des patients de test
async function addTestPatients(supabase) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  
  const patients = [
    {
      nom: 'Dupont',
      prenom: 'Lucas',
      date_naissance: '2015-03-15',
      user_id: user.id
    },
    {
      nom: 'Martin',
      prenom: 'Emma',
      date_naissance: '2014-07-22',
      user_id: user.id
    }
  ];
  
  for (const patient of patients) {
    const { error } = await supabase
      .from('patients')
      .insert([patient]);
    
    if (error) {
      console.error('Erreur patient:', error);
    } else {
      console.log('✅ Patient ajouté:', patient.prenom, patient.nom);
    }
  }
}

// 3. Ajouter des bilans de référence de test
async function addTestReferenceBilans(supabase) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  
  const bilans = [
    {
      file_name: 'Bilan_test_1.pdf',
      description: 'Bilan de référence pour test',
      file_path: 'test/bilan1.pdf',
      content: 'BILAN PSYCHOLOGIQUE DE TEST\n\nCe bilan de référence contient un style de rédaction spécifique avec des termes techniques et une structure particulière.',
      user_id: user.id
    },
    {
      file_name: 'Bilan_test_2.pdf',
      description: 'Bilan de référence détaillé',
      file_path: 'test/bilan2.pdf',
      content: 'BILAN PSYCHOLOGIQUE DÉTAILLÉ\n\nÉvaluation complète avec analyse approfondie des résultats et recommandations spécifiques.',
      user_id: user.id
    }
  ];
  
  for (const bilan of bilans) {
    const { error } = await supabase
      .from('bilans_reference')
      .insert([bilan]);
    
    if (error) {
      console.error('Erreur bilan:', error);
    } else {
      console.log('✅ Bilan ajouté:', bilan.file_name);
    }
  }
}

// 4. Ajouter des préférences de test
async function addTestPreferences(supabase) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  
  const preferences = [
    {
      preference_text: "Éviter le mot 'neuropsychologique'",
      user_id: user.id
    },
    {
      preference_text: "Utiliser un ton plus concis",
      user_id: user.id
    }
  ];
  
  for (const pref of preferences) {
    const { error } = await supabase
      .from('user_preferences')
      .insert([pref]);
    
    if (error) {
      console.error('Erreur préférence:', error);
    } else {
      console.log('✅ Préférence ajoutée:', pref.preference_text);
    }
  }
}

// Exécuter le script
async function runScript() {
  try {
    const supabase = await createTestAccount();
    if (!supabase) return;
    
    await addTestPatients(supabase);
    await addTestReferenceBilans(supabase);
    await addTestPreferences(supabase);
    
    console.log('🎉 Données de test ajoutées avec succès !');
    console.log('📧 Connectez-vous avec: test@redakia.com / test123456');
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

runScript();

