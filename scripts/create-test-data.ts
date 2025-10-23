import { createClient } from '@supabase/supabase-js';

// Configuration Supabase locale
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

const supabase = createClient(supabaseUrl, supabaseKey);

// Données de test pour les patients
const testPatients = [
  {
    nom: 'Dupont',
    prenom: 'Lucas',
    date_naissance: '2015-03-15',
    created_at: new Date().toISOString()
  },
  {
    nom: 'Martin',
    prenom: 'Emma',
    date_naissance: '2014-07-22',
    created_at: new Date().toISOString()
  },
  {
    nom: 'Bernard',
    prenom: 'Alexandre',
    date_naissance: '2016-11-08',
    created_at: new Date().toISOString()
  }
];

// Données de test pour les bilans de référence
const testReferenceBilans = [
  {
    file_name: 'Bilan_reference_1.pdf',
    description: 'Bilan de référence pour test - style professionnel',
    file_path: 'test/bilan1.pdf',
    content: `BILAN PSYCHOLOGIQUE DE RÉFÉRENCE

Évaluation psychologique réalisée le [DATE] pour [NOM] âgé de [AGE] ans.

RÉSULTATS WISC-V:
- Indice de Compréhension Verbale: 105
- Indice Visuo-Spatial: 98
- Indice de Raisonnement Fluide: 102
- Indice de Mémoire de Travail: 95
- Indice de Vitesse de Traitement: 88

OBSERVATIONS:
L'enfant présente un profil cognitif hétérogène avec des forces en compréhension verbale et des difficultés en vitesse de traitement. La motivation était bonne tout au long de l'évaluation.

CONCLUSION:
Fonctionnement cognitif dans la moyenne avec des spécificités selon les domaines évalués. Recommandations d'aménagements pédagogiques.`,
    uploaded_at: new Date().toISOString()
  },
  {
    file_name: 'Bilan_reference_2.pdf',
    description: 'Bilan de référence pour test - style détaillé',
    file_path: 'test/bilan2.pdf',
    content: `BILAN PSYCHOLOGIQUE DÉTAILLÉ

Évaluation neuropsychologique complète réalisée le [DATE].

CONTEXTE:
L'enfant a été adressé pour une évaluation des difficultés d'apprentissage. Antécédents familiaux de troubles des apprentissages.

RÉSULTATS DÉTAILLÉS:
- ICV: 112 (performance élevée)
- IVS: 89 (performance dans la moyenne)
- IRF: 94 (performance dans la moyenne)
- IMT: 87 (performance en dessous de la moyenne)
- IVT: 76 (performance en dessous de la moyenne)

ANALYSE:
Profil cognitif hétérogène avec des forces en compréhension verbale et des faiblesses en vitesse de traitement et mémoire de travail. Impact sur les apprentissages scolaires.

RECOMMANDATIONS:
- Aménagements pédagogiques
- Suivi orthophonique
- Adaptation des supports d'apprentissage`,
    uploaded_at: new Date().toISOString()
  }
];

async function createTestData() {
  try {
    console.log('🚀 Création des données de test...');

    // 1. Créer un utilisateur de test
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'test@redakia.com',
      password: 'test123456',
      options: {
        data: {
          full_name: 'Utilisateur Test'
        }
      }
    });

    if (authError && !authError.message.includes('already registered')) {
      console.error('Erreur création utilisateur:', authError);
      return;
    }

    console.log('✅ Utilisateur de test créé');

    // 2. Récupérer l'ID de l'utilisateur
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error('❌ Aucun utilisateur connecté');
      return;
    }

    const userId = user.id;
    console.log('✅ ID utilisateur:', userId);

    // 3. Créer les patients de test
    for (const patient of testPatients) {
      const { data, error } = await supabase
        .from('patients')
        .insert([{ ...patient, user_id: userId }])
        .select();

      if (error) {
        console.error('Erreur création patient:', error);
      } else {
        console.log('✅ Patient créé:', patient.prenom, patient.nom);
      }
    }

    // 4. Créer les bilans de référence de test
    for (const bilan of testReferenceBilans) {
      const { data, error } = await supabase
        .from('bilans_reference')
        .insert([{ ...bilan, user_id: userId }])
        .select();

      if (error) {
        console.error('Erreur création bilan référence:', error);
      } else {
        console.log('✅ Bilan de référence créé:', bilan.file_name);
      }
    }

    // 5. Créer des préférences utilisateur de test
    const testPreferences = [
      {
        preference_text: "Éviter le mot 'neuropsychologique' dans les conclusions",
        user_id: userId
      },
      {
        preference_text: "Utiliser un ton plus concis et direct",
        user_id: userId
      },
      {
        preference_text: "Mentionner systématiquement les forces de l'enfant",
        user_id: userId
      }
    ];

    for (const pref of testPreferences) {
      const { data, error } = await supabase
        .from('user_preferences')
        .insert([pref])
        .select();

      if (error) {
        console.error('Erreur création préférence:', error);
      } else {
        console.log('✅ Préférence créée:', pref.preference_text);
      }
    }

    console.log('🎉 Données de test créées avec succès !');
    console.log('📧 Email de test: test@redakia.com');
    console.log('🔑 Mot de passe: test123456');

  } catch (error) {
    console.error('❌ Erreur lors de la création des données de test:', error);
  }
}

// Exécuter le script
createTestData();

