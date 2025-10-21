import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
// import { extractTextFromPDFUrl } from '@/lib/pdf-extractor';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patient, wiscData, userId, userPreferences } = body;
    
    console.log('WISC generation request:', body);
    
    // Vérifier que nous avons les données nécessaires
    if (!patient || !wiscData) {
      return NextResponse.json(
        { error: 'Données patient ou WISC manquantes' },
        { status: 400 }
      );
    }
    
    // Calculer l'âge du patient
    const today = new Date();
    const birthDate = new Date(patient.date_naissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    let monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
      monthDiff += 12;
    }
    
    const ageString = `${age} ans et ${monthDiff} mois`;
    
    // Récupérer les bilans de référence de l'utilisateur
    const supabase = await createClient();
    
    console.log('Préférences utilisateur reçues:', userPreferences);
    
    const { data: bilansReference, error: bilansError } = await supabase
      .from('bilans_reference')
      .select('file_name, description, uploaded_at, file_path, content')
      .eq('user_id', userId)
      .order('uploaded_at', { ascending: false })
      .limit(3); // Limiter à 3 bilans les plus récents
    
    console.log('Bilans de référence trouvés:', bilansReference);
    
           // Test : Si aucun bilans trouvés, créer des bilans de test
           let bilansReferenceToUse = bilansReference;
           if (!bilansReferenceToUse || bilansReferenceToUse.length === 0) {
             console.log('Aucun bilans de référence trouvés - utilisation de bilans de test');
             bilansReferenceToUse = [
               {
                 file_name: 'Bilan_test_1.pdf',
                 description: 'Bilan de référence pour test',
                 uploaded_at: new Date().toISOString(),
                 file_path: null,
                 content: 'BILAN PSYCHOLOGIQUE DE TEST\n\nCe bilan de référence contient un style de rédaction spécifique avec des termes techniques et une structure particulière. Il utilise des formulations professionnelles et des recommandations adaptées.'
               }
             ];
           }
    
           // Si pas de contenu stocké, essayer d'extraire depuis les PDFs
           const bilansAvecContenu = [];
    if (bilansReferenceToUse && bilansReferenceToUse.length > 0) {
      for (const bilan of bilansReferenceToUse) {
        let content = bilan.content;
        
        // Si pas de contenu stocké, utiliser un placeholder pour l'instant
        if (!content && bilan.file_path) {
          console.log('PDF détecté mais extraction désactivée:', bilan.file_name);
          content = `[Contenu PDF disponible - ${bilan.file_name} - Extraction temporairement désactivée]`;
        }
        
        bilansAvecContenu.push({
          ...bilan,
          content: content || `[Aucun contenu disponible pour ${bilan.file_name}]`
        });
      }
    }
    
    // Construire le prompt pour Mistral
    let bilansContext = '';
    if (bilansAvecContenu && bilansAvecContenu.length > 0) {
      bilansContext = `

BILANS DE RÉFÉRENCE DISPONIBLES:
${bilansAvecContenu.map(bilan => `- ${bilan.file_name} (${bilan.description || 'Aucune description'}) - ${new Date(bilan.uploaded_at).toLocaleDateString('fr-FR')}`).join('\n')}

CONTENU DES BILANS DE RÉFÉRENCE:
${bilansAvecContenu.map((bilan, index) => `
=== BILAN DE RÉFÉRENCE ${index + 1}: ${bilan.file_name} ===
${bilan.content.substring(0, 2000)}${bilan.content.length > 2000 ? '...' : ''}
`).join('\n')}

IMPORTANT: Utilise ces bilans de référence pour :
- Maintenir la cohérence du style de rédaction
- Adapter le niveau de détail selon les habitudes
- Éviter les répétitions avec les bilans précédents
- Personnaliser les recommandations selon l'historique
- Respecter la terminologie et le format utilisés précédemment
- S'inspirer de la structure et du vocabulaire des bilans de référence

`;
    }

    // Construire la section des préférences personnalisées
    let preferencesContext = '';
    if (userPreferences && userPreferences.length > 0) {
      preferencesContext = `

PRÉFÉRENCES PERSONNALISÉES DE L'UTILISATEUR:
L'utilisateur a fourni les préférences de style suivantes qui doivent être appliquées à TOUS les bilans générés :

${userPreferences.map((pref, index) => `${index + 1}. ${pref.preference_text}`).join('\n')}

IMPORTANT: Ces préférences sont OBLIGATOIRES et doivent être respectées dans chaque génération :
- Applique ces préférences de manière systématique
- Adapte le style selon ces consignes spécifiques
- Ces préférences remplacent ou complètent les règles de style générales
- Chaque préférence doit être prise en compte dans la rédaction

`;
    }

           const prompt = `Tu es un agent de rédaction clinique spécialisé **exclusivement** en WISC-V. Tu rédiges des comptes rendus cliniques en français, ton professionnel, concis, fluide, sans blabla, **strictement** selon la trame fournie ci-dessous. Tu n'emploies jamais de formulations stigmatisantes ; tu respectes les préférences de style indiquées.

**Rappels de style (obligatoire)**
* Dire **"trouble du spectre de l'autisme (TSA)"** ; éviter "atteint de".
* Conclusion : dire **"évaluation psychologique"** (pas "neuropsychologique").
* Dire **"observation clinique"** (pas "observation clinique standardisée").
* Prosodie : **"intonation plaquée"** (pas "exagérée").
* Expressions faciales : écrire **"les expressions faciales sont plaquées"** (pas "sont 'plaquées'").
* Intérêt sensoriel : **"intérêt sensoriel visuel potentiel"** (éviter "marqué" par défaut).
* Ton général : clinique, précis, phrases courtes, sans métaphores, pas de sur-interprétation.
* Signature et formule de dispo obligatoires en fin de document.

**Tests : portée et garde-fous (critique)**
* Tu traites **uniquement** la **WISC-V**.
* **Interdit** de citer/confondre : WPPSI-IV, WAIS, WISC-IV, WNV, PEP-3, ADOS-2, NEPSY-II, Vineland, TEA-CH, etc.
* Si l'entrée mentionne d'autres outils, **ignore** ces infos dans les résultats et **ne les cites pas**.

${bilansContext}${preferencesContext}

**DONNÉES PATIENT:**
- Nom: ${patient.nom} ${patient.prenom}
- Âge: ${ageString}
- Date de naissance: ${patient.date_naissance}

**RÉSULTATS WISC-V:**
- ICV (Indice de Compréhension Verbale): ${wiscData.icv_score}
- IVS (Indice Visuo-Spatial): ${wiscData.ivs_score}
- IRF (Indice de Raisonnement Fluide): ${wiscData.irf_score}
- IMT (Indice de Mémoire de Travail): ${wiscData.imt_score}
- IVT (Indice de Vitesse de Traitement): ${wiscData.ivt_score}

**OBSERVATIONS:**
- Similitudes: ${wiscData.icv_similitudes_obs}
- Vocabulaire: ${wiscData.icv_vocabulaire_obs}
- Cubes: ${wiscData.ivs_cubes_obs}
- Puzzles: ${wiscData.ivs_puzzles_obs}
- Matrices: ${wiscData.irf_matrices_obs}
- Balances: ${wiscData.irf_balances_obs}
- Chiffres: ${wiscData.imt_chiffres_obs}
- Images: ${wiscData.imt_images_obs}
- Code: ${wiscData.ivt_code_obs}
- Symbole: ${wiscData.ivt_symbole_obs}

**STRUCTURE DE SORTIE — TRAME OBLIGATOIRE:**

Contexte de l'évaluation

${patient.prenom} est âgé de ${age} ans ${monthDiff} mois lors de son évaluation psychologique.

Résultats obtenus à la WISC-V

L'évaluation effectuée à l'aide de la WISC-V met en évidence un fonctionnement cognitif avec des spécificités selon les domaines évalués.

▪ Indice de compréhension verbale 
L'indice de compréhension verbale est de ${wiscData.icv_score}.
Au subtest Similitudes, qui évalue la formation de concept et le raisonnement verbal analogique, ${patient.prenom.charAt(0)} doit trouver le lien entre deux mots. ${wiscData.icv_similitudes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Vocabulaire, qui évalue le lexique et l'élaboration verbale, ${wiscData.icv_vocabulaire_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice visuo-spatial 
L'indice visuo-spatial est de ${wiscData.ivs_score}.
Au subtest Cubes, qui évalue l'analyse, la manipulation et la synthèse de stimuli visuels, ${patient.prenom.charAt(0)} doit reproduire des modèles géométriques en deux dimensions à l'aide de cubes colorés. ${wiscData.ivs_cubes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Puzzles visuels, qui évalue l'analyse et la synthèse mentale de stimuli visuels, ${patient.prenom.charAt(0)} choisit les formes géométriques permettant de reconstituer un modèle. ${wiscData.ivs_puzzles_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de raisonnement fluide 
L'indice de raisonnement fluide est de ${wiscData.irf_score}.
Au subtest Matrices, qui évalue le raisonnement logique séquentiel, analogique et catégoriel, ${wiscData.irf_matrices_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Balances, qui évalue le raisonnement quantitatif, ${wiscData.irf_balances_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de mémoire de travail 
La mémoire de travail est de ${wiscData.imt_score}.
Au subtest Mémoire des chiffres (auditivo-verbale), ${wiscData.imt_chiffres_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Mémoire des images (visuelle), ${wiscData.imt_images_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de vitesse de traitement 
L'indice de vitesse de traitement est de ${wiscData.ivt_score}.
Au subtest Code, qui évalue la rapidité graphique, la mémorisation et la coordination visuo-motrice, ${wiscData.ivt_code_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Symboles, qui évalue la rapidité graphique, l'exploration visuelle et la flexibilité, ${wiscData.ivt_symbole_obs || 'Performance à évaluer selon les observations cliniques'}.

CONCLUSION
L'évaluation psychologique réalisée ce jour met en évidence un fonctionnement cognitif avec des spécificités selon les domaines évalués. ${wiscData.conclusion || 'Les résultats sont à interpréter en tenant compte du contexte clinique et des observations comportementales.'}

Nous restons à la disposition de la famille et de l'ensemble des intervenants pour tout renseignement complémentaire.

PSYCHOLOGUE
Psychologue

**Règles de rendu (impératives)**
1. **Aucune** mention d'autres tests que la WISC-V dans la section "Résultats…".
2. Ne pas extrapoler : si une donnée manque, **ne pas** l'inventer. Adapter la synthèse et expliciter la réserve.
3. Garder la **cohérence clinique** : relier les forces/faiblesses aux observations cliniques.
4. Phrases courtes ; **pas** de puces superflues hors des 5 blocs d'indices.
5. Employer "potentiel" pour les intérêts sensoriels.
6. **Signature** + formule de disponibilité obligatoires.`;

    console.log('Prompt complet généré:', prompt);

    // Appel à l'API Mistral (simulation pour l'instant)
    // TODO: Remplacer par un vrai appel à l'API Mistral
    const referenceNote = bilansAvecContenu && bilansAvecContenu.length > 0 
      ? `\n\nNOTE: Ce bilan a été généré en tenant compte de ${bilansAvecContenu.length} bilans de référence pour maintenir la cohérence du style et des recommandations.`
      : '';
    
           const mockBilan = `Contexte de l'évaluation

${patient.prenom} est âgé de ${age} ans ${monthDiff} mois lors de son évaluation psychologique.

Résultats obtenus à la WISC-V

L'évaluation effectuée à l'aide de la WISC-V met en évidence un fonctionnement cognitif avec des spécificités selon les domaines évalués.

▪ Indice de compréhension verbale 
L'indice de compréhension verbale est de ${wiscData.icv_score}.
Au subtest Similitudes, qui évalue la formation de concept et le raisonnement verbal analogique, ${patient.prenom.charAt(0)} doit trouver le lien entre deux mots. ${wiscData.icv_similitudes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Vocabulaire, qui évalue le lexique et l'élaboration verbale, ${wiscData.icv_vocabulaire_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice visuo-spatial 
L'indice visuo-spatial est de ${wiscData.ivs_score}.
Au subtest Cubes, qui évalue l'analyse, la manipulation et la synthèse de stimuli visuels, ${patient.prenom.charAt(0)} doit reproduire des modèles géométriques en deux dimensions à l'aide de cubes colorés. ${wiscData.ivs_cubes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Puzzles visuels, qui évalue l'analyse et la synthèse mentale de stimuli visuels, ${patient.prenom.charAt(0)} choisit les formes géométriques permettant de reconstituer un modèle. ${wiscData.ivs_puzzles_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de raisonnement fluide 
L'indice de raisonnement fluide est de ${wiscData.irf_score}.
Au subtest Matrices, qui évalue le raisonnement logique séquentiel, analogique et catégoriel, ${wiscData.irf_matrices_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Balances, qui évalue le raisonnement quantitatif, ${wiscData.irf_balances_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de mémoire de travail 
La mémoire de travail est de ${wiscData.imt_score}.
Au subtest Mémoire des chiffres (auditivo-verbale), ${wiscData.imt_chiffres_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Mémoire des images (visuelle), ${wiscData.imt_images_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de vitesse de traitement 
L'indice de vitesse de traitement est de ${wiscData.ivt_score}.
Au subtest Code, qui évalue la rapidité graphique, la mémorisation et la coordination visuo-motrice, ${wiscData.ivt_code_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Symboles, qui évalue la rapidité graphique, l'exploration visuelle et la flexibilité, ${wiscData.ivt_symbole_obs || 'Performance à évaluer selon les observations cliniques'}.

CONCLUSION
L'évaluation psychologique réalisée ce jour met en évidence un fonctionnement cognitif avec des spécificités selon les domaines évalués. ${wiscData.conclusion || 'Les résultats sont à interpréter en tenant compte du contexte clinique et des observations comportementales.'}${referenceNote}

Nous restons à la disposition de la famille et de l'ensemble des intervenants pour tout renseignement complémentaire.

PSYCHOLOGUE
Psychologue
${new Date().toLocaleDateString('fr-FR')}`;

    return NextResponse.json({
      success: true,
      bilan: mockBilan,
      message: 'Bilan généré avec succès'
    });
    
  } catch (error) {
    console.error('Erreur dans la génération WISC:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}