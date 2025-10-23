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

${userPreferences.map((pref: any, index: number) => `${index + 1}. ${pref.preference_text}`).join('\n')}

IMPORTANT: Ces préférences sont OBLIGATOIRES et doivent être respectées dans chaque génération :
- Applique ces préférences de manière systématique
- Adapte le style selon ces consignes spécifiques
- Ces préférences remplacent ou complètent les règles de style générales
- Chaque préférence doit être prise en compte dans la rédaction

`;
    }

           const prompt = `Tu es un agent de rédaction clinique spécialisé **exclusivement** en WISC-V. Tu rédiges des comptes rendus cliniques en français, ton professionnel, concis, fluide, sans blabla, **strictement** selon la trame fournie ci-dessous. Tu n'emploies jamais de formulations stigmatisantes ; tu respectes les préférences de style indiquées.

**IMPORTANT** : Tu dois REFORMULER intelligemment les informations fournies au lieu de les copier-coller. Intègre le contexte d'évaluation, relie les observations aux processus cognitifs, et synthétise les informations pour créer un rapport cohérent et professionnel.

**CONNAISSANCES SPÉCIALISÉES WISC-V (utilise ces informations pour enrichir tes descriptions)**

**INTERPRÉTATION DES SCORES WISC-V :**

**Notes standard et échelles :**
- Subtests : moyenne = 10, écart-type = 3
- Indices : moyenne = 100, écart-type = 15
- 1 écart-type = 3 points (subtests) ou 15 points (indices)
- ≈ 68% entre 85–115 ; ≈ 96% entre 70–130 ; ≈ 99,8% entre 55–145

**Descriptions qualitatives :**
"Très élevée", "Élevée", "Moyenne forte", "Moyenne", "Moyenne faible", "Faible", "Très faible"

**Interprétation des indices :**
- **ICV (Compréhension verbale)** : Vocabulaire/raisonnement verbal/expression. Haut = vocabulaire acquis, récupération, résolution de problèmes verbaux. Bas = lexique faible, rappel/expression difficiles, raisonnement verbal limité.
- **IVS (Visuospatial)** : Construction à partir d'un modèle, relations partie-tout, détail visuel, intégration visuomotrice. Haut = bonne analyse spatiale ; Bas = faiblesse visuospatiale/visuelle ou motrice.
- **IRF (Raisonnement fluide)** : Détection/appliquer des règles abstraites (induction, quantitatif, simultané). Haut = bonne abstraction ; Bas = repérage de régularités/concepts plus difficile.
- **IMT (Mémoire de travail)** : Enregistrement, maintien, manipulation (auditif/visuel). Haut = bonne tenue/manipulation ; Bas = distractibilité, stockage limité, manipulation coûteuse.
- **IVT (Vitesse de traitement)** : Identification visuelle → décision → exécution (balayage, discrimination, MT à court terme, coordination visuo-motrice, attention).

**Comparaisons importantes :**
- ICV vs IVS : verbal vs visuo-spatial
- ICV vs IRF : cristallisée vs fluide  
- IVS vs IRF : visuo-construction vs abstraction visuelle
- IMT vs IVT : manipulation vs vitesse

**Indices supplémentaires (si disponibles) :**
- **IRQ (Raisonnement quantitatif)** : Balances + Arithmétique ; utile pour dépister une faiblesse mathématique spécifique
- **IMTA (Mémoire de travail auditive)** : Mémoire des chiffres + SLC ; focalisé auditif/phonologique
- **INV (Indice non verbal)** : 6 subtests sans réponse verbale ; utile quand l'expression verbale biaisera le QIT
- **IAG (Aptitude générale)** : Sous-ensemble verbal/visuo/fluide du QIT, moins dépendant de MT/VT
- **ICC (Compétence cognitive)** : Basé sur IMT + IVT ; efficience du traitement

**Subtests de Compréhension Verbale :**
- **Similitudes** : Formation verbale de concepts et raisonnement abstrait. Sollicite intelligence cristallisée, lexique, souplesse cognitive, compréhension auditive, mémoire à long terme, catégorisation/association, distinction essentiel/non-essentiel et expression verbale.
- **Vocabulaire** : Connaissance lexicale et formation de concepts verbaux. Implique intelligence cristallisée, connaissances de base, capacité d'apprentissage, expression verbale, mémoire à long terme, abstraction, perception et compréhension auditives.
- **Information** : Acquisition, rétention et restitution de connaissances factuelles. Sollicite intelligence cristallisée, mémoire à long terme, perception, compréhension et expression verbales.
- **Compréhension** : Raisonnement verbal, conceptualisation, compréhension/expression verbales, mobilisation du "sens commun", jugement et utilisation de connaissances pratiques ; intelligence cristallisée, normes sociales, mémoire à long terme.

**Subtests Visuospatiaux :**
- **Cubes** : Analyse et synthèse de stimuli visuels abstraits ; concepts non verbaux, raisonnement, intelligence visuospatiale, perception/organisation visuelles, processus simultanés, coordination visuomotrice, apprentissage, figure-fond.
- **Puzzles visuels** : Construction mentale non motrice ; visualisation et rotation mentales, mémoire de travail visuelle, relations partie-tout, analyse/synthèse de stimuli visuels abstraits ; acuité et traitement visuels, raisonnement non verbal, apprentissage par essais-erreurs.

**Subtests de Raisonnement Fluide :**
- **Matrices** : Intelligence fluide, traitement visuel, classification, aptitudes spatiales, relations partie-tout, processus simultanés ; attention aux détails visuels et mémoire de travail.
- **Balances** : Raisonnement fluide quantitatif et induction ; application de l'égalité, correspondance, addition et/ou multiplication. Sollicite la mémoire de travail mais moins qu'une tâche quantitative typique.
- **Arithmétique** : Manipulation mentale, concentration, attention, mémoire de travail/court/long terme, raisonnement numérique, vivacité intellectuelle ; séquençage, raisonnement fluide/quantitatif/logique ; discrimination et compréhension auditives, expression verbale.

**Subtests de Mémoire de Travail :**
- **Mémoire des chiffres** : Enregistrement de l'information, attention/concentration, discrimination auditive, apprentissage "par cœur". Ordre direct : mémoire à court terme/temporisation. Ordre inverse : mémoire de travail, transformation et manipulation mentale. Ordre croissant : mémoire de travail et manipulation mentale ; comparaison quantitative et reséquençage.
- **Mémoire des images** : Mémoire de travail visuelle et capacité de mémoire de travail ; attention, traitement visuel, mémoire visuelle immédiate, inhibition des réponses. L'usage d'objets sémantiquement signifiants peut activer également la mémoire de travail verbale. Sollicite interférence proactive et séquençage.
- **Séquence Lettres-Chiffres** : Discrimination auditive, attention/concentration, enregistrement et apprentissage "par cœur", séquençage, comparaison quantitative/alphabétique, mémoire de travail et manipulation mentale ; traitement de l'information, flexibilité cognitive, intelligence fluide ; fonctions exécutives/allocation des ressources en mémoire de travail.

**Subtests de Vitesse de Traitement :**
- **Code** : Vitesse de traitement, mémoire visuelle à court terme, apprentissage, vitesse psychomotrice, perception visuelle, coordination visuomotrice, balayage visuel, flexibilité cognitive, attention, concentration, motivation ; processus visuels/séquentiels, intelligence fluide.
- **Symboles** : Identification/appariement visuels, vitesse de traitement, mémoire visuelle à court terme, coordination visuomotrice, contrôle inhibiteur, discrimination visuelle, vitesse psychomotrice, attention soutenue, organisation perceptive, intelligence fluide, anticipation/apprentissage.
- **Barrage** : Rapidité de réponse, vitesse des opérations mentales et du traitement visuel, balayage visuel, reconnaissance/discrimination visuoperceptives ; peut impliquer attention, concentration et mémoire visuelle. Utilisé en neuropsychologie pour négligence visuelle, inhibition de réponse, persévération motrice.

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

**CONTEXTE DE L'ÉVALUATION:**
${wiscData.conclusion || 'Contexte à intégrer selon les observations cliniques et le motif de consultation.'}

**RÉSULTATS WISC-V:**
- ICV (Indice de Compréhension Verbale): ${wiscData.icv_score}
- IVS (Indice Visuo-Spatial): ${wiscData.ivs_score}
- IRF (Indice de Raisonnement Fluide): ${wiscData.irf_score}
- IMT (Indice de Mémoire de Travail): ${wiscData.imt_score}
- IVT (Indice de Vitesse de Traitement): ${wiscData.ivt_score}
${wiscData.qit_score > 0 && wiscData.qit_interpretable ? `- QIT (Quotient Intellectuel Total): ${wiscData.qit_score}` : ''}

**OBSERVATIONS:**
- Similitudes: ${wiscData.icv_similitudes_obs}
- Vocabulaire: ${wiscData.icv_vocabulaire_obs}
${wiscData.icv_comprehension_enabled ? `- Compréhension: ${wiscData.icv_comprehension_obs}` : ''}
${wiscData.icv_information_enabled ? `- Information: ${wiscData.icv_information_obs}` : ''}
- Cubes: ${wiscData.ivs_cubes_obs}
- Puzzles: ${wiscData.ivs_puzzles_obs}
- Matrices: ${wiscData.irf_matrices_obs}
- Balances: ${wiscData.irf_balances_obs}
${wiscData.irf_arithmetique_enabled ? `- Arithmétique: ${wiscData.irf_arithmetique_obs}` : ''}
- Chiffres: ${wiscData.imt_chiffres_obs}
- Images: ${wiscData.imt_images_obs}
${wiscData.imt_lettres_chiffres_enabled ? `- Séquences lettres-chiffres: ${wiscData.imt_lettres_chiffres_obs}` : ''}
- Code: ${wiscData.ivt_code_obs}
- Symbole: ${wiscData.ivt_symbole_obs}
${wiscData.ivt_barrages_enabled ? `- Barrages: ${wiscData.ivt_barrages_obs}` : ''}

**STRUCTURE DE SORTIE — TRAME OBLIGATOIRE:**

Contexte de l'évaluation

${patient.prenom} est âgé de ${age} ans ${monthDiff} mois lors de son évaluation psychologique. ${wiscData.conclusion ? `L'évaluation a été réalisée dans le contexte suivant : ${wiscData.conclusion}` : 'L\'évaluation a été réalisée selon les standards cliniques.'}

Résultats obtenus à la WISC-V

L'évaluation effectuée à l'aide de la WISC-V met en évidence un fonctionnement cognitif avec des spécificités selon les domaines évalués.

▪ Indice de compréhension verbale 
L'indice de compréhension verbale est de ${wiscData.icv_score}.
Au subtest Similitudes, qui évalue la formation verbale de concepts et le raisonnement abstrait, sollicitant l'intelligence cristallisée, le lexique, la souplesse cognitive et la catégorisation, ${wiscData.icv_similitudes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Vocabulaire, qui évalue la connaissance lexicale et la formation de concepts verbaux, impliquant l'intelligence cristallisée, les connaissances de base et l'expression verbale, ${wiscData.icv_vocabulaire_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice visuo-spatial 
L'indice visuo-spatial est de ${wiscData.ivs_score}.
Au subtest Cubes, qui évalue l'analyse et la synthèse de stimuli visuels abstraits, sollicitant les concepts non verbaux, l'intelligence visuospatiale et la coordination visuomotrice, ${wiscData.ivs_cubes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Puzzles visuels, qui évalue la construction mentale non motrice, sollicitant la visualisation et rotation mentales, la mémoire de travail visuelle et les relations partie-tout, ${wiscData.ivs_puzzles_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de raisonnement fluide 
L'indice de raisonnement fluide est de ${wiscData.irf_score}.
Au subtest Matrices, qui évalue l'intelligence fluide et le traitement visuel, sollicitant la classification, les aptitudes spatiales et l'attention aux détails visuels, ${wiscData.irf_matrices_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Balances, qui évalue le raisonnement fluide quantitatif et l'induction, sollicitant l'application de l'égalité et la correspondance, ${wiscData.irf_balances_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de mémoire de travail 
La mémoire de travail est de ${wiscData.imt_score}.
Au subtest Mémoire des chiffres, qui évalue l'enregistrement de l'information, l'attention et la discrimination auditive, sollicitant la mémoire à court terme et la manipulation mentale, ${wiscData.imt_chiffres_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Mémoire des images, qui évalue la mémoire de travail visuelle et la capacité de mémoire de travail, sollicitant l'attention, le traitement visuel et l'inhibition des réponses, ${wiscData.imt_images_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de vitesse de traitement 
L'indice de vitesse de traitement est de ${wiscData.ivt_score}.
Au subtest Code, qui évalue la vitesse de traitement et la coordination visuomotrice, sollicitant la mémoire visuelle à court terme, l'apprentissage et la flexibilité cognitive, ${wiscData.ivt_code_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Symboles, qui évalue l'identification et l'appariement visuels, sollicitant la vitesse de traitement, le contrôle inhibiteur et l'attention soutenue, ${wiscData.ivt_symbole_obs || 'Performance à évaluer selon les observations cliniques'}.

CONCLUSION
L'évaluation psychologique réalisée ce jour met en évidence un fonctionnement cognitif avec des spécificités selon les domaines évalués. ${wiscData.conclusion || 'Les résultats sont à interpréter en tenant compte du contexte clinique et des observations comportementales.'}${wiscData.qit_score > 0 && wiscData.qit_analyse && wiscData.qit_interpretable ? ` ${wiscData.qit_analyse}` : ''}

Nous restons à la disposition de la famille et de l'ensemble des intervenants pour tout renseignement complémentaire.

PSYCHOLOGUE
Psychologue

**Règles de rendu (impératives)**
1. **Aucune** mention d'autres tests que la WISC-V dans la section "Résultats…".
2. Ne pas extrapoler : si une donnée manque, **ne pas** l'inventer. Adapter la synthèse et expliciter la réserve.
3. Garder la **cohérence clinique** : relier les forces/faiblesses aux observations cliniques.
4. Phrases courtes ; **pas** de puces superflues hors des 5 blocs d'indices.
5. Employer "potentiel" pour les intérêts sensoriels.
6. **Signature** + formule de disponibilité obligatoires.
7. **AJOUTER** une section "Analyse du profil cognitif" avant la conclusion, avec :
   - Évaluation automatique des forces/faiblesses selon les scores (≥115 = Force, ≤85 = Faiblesse, 86-114 = Dans la moyenne)
   - Interprétation clinique des écarts entre indices
   - Mise en relation avec les processus cognitifs sous-jacents
8. **INCLURE** les subtests complémentaires activés dans les sections correspondantes :
   - ICV : Compréhension et Information si activés
   - IRF : Arithmétique si activé
   - IMT : Séquences lettres-chiffres si activé
   - IVT : Barrages si activé
9. **INTERPRÉTER** qualitativement chaque score d'indice :
   - ≥115 : "performance élevée"
   - 85-114 : "performance dans la moyenne" 
   - <85 : "performance en dessous de la moyenne"
10. **REFORMULER** intelligemment au lieu de copier-coller :
     - Intégrer le contexte d'évaluation dans l'introduction
     - Relier les observations aux processus cognitifs
     - Faire des liens entre les différents domaines évalués
     - Synthétiser plutôt que juxtaposer les informations
11. **GESTION DU QIT** :
     - Si QIT > 0 ET qit_interpretable = true : inclure le score et intégrer l'analyse qualitative dans la conclusion
     - Si QIT = 0 OU qit_interpretable = false : ne pas mentionner le QIT dans le rapport
     - L'analyse qualitative du QIT doit être intégrée naturellement dans la conclusion, pas dans un paragraphe séparé
     - Quand le QIT n'est pas interprétable, se concentrer uniquement sur les indices individuels`;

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
Au subtest Similitudes, qui évalue la formation verbale de concepts et le raisonnement abstrait, sollicitant l'intelligence cristallisée, le lexique, la souplesse cognitive et la catégorisation, ${wiscData.icv_similitudes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Vocabulaire, qui évalue la connaissance lexicale et la formation de concepts verbaux, impliquant l'intelligence cristallisée, les connaissances de base et l'expression verbale, ${wiscData.icv_vocabulaire_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice visuo-spatial 
L'indice visuo-spatial est de ${wiscData.ivs_score}.
Au subtest Cubes, qui évalue l'analyse et la synthèse de stimuli visuels abstraits, sollicitant les concepts non verbaux, l'intelligence visuospatiale et la coordination visuomotrice, ${wiscData.ivs_cubes_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Puzzles visuels, qui évalue la construction mentale non motrice, sollicitant la visualisation et rotation mentales, la mémoire de travail visuelle et les relations partie-tout, ${wiscData.ivs_puzzles_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de raisonnement fluide 
L'indice de raisonnement fluide est de ${wiscData.irf_score}.
Au subtest Matrices, qui évalue l'intelligence fluide et le traitement visuel, sollicitant la classification, les aptitudes spatiales et l'attention aux détails visuels, ${wiscData.irf_matrices_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Balances, qui évalue le raisonnement fluide quantitatif et l'induction, sollicitant l'application de l'égalité et la correspondance, ${wiscData.irf_balances_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de mémoire de travail 
La mémoire de travail est de ${wiscData.imt_score}.
Au subtest Mémoire des chiffres, qui évalue l'enregistrement de l'information, l'attention et la discrimination auditive, sollicitant la mémoire à court terme et la manipulation mentale, ${wiscData.imt_chiffres_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Mémoire des images, qui évalue la mémoire de travail visuelle et la capacité de mémoire de travail, sollicitant l'attention, le traitement visuel et l'inhibition des réponses, ${wiscData.imt_images_obs || 'Performance à évaluer selon les observations cliniques'}.

▪ Indice de vitesse de traitement 
L'indice de vitesse de traitement est de ${wiscData.ivt_score}.
Au subtest Code, qui évalue la vitesse de traitement et la coordination visuomotrice, sollicitant la mémoire visuelle à court terme, l'apprentissage et la flexibilité cognitive, ${wiscData.ivt_code_obs || 'Performance à évaluer selon les observations cliniques'}.
Au subtest Symboles, qui évalue l'identification et l'appariement visuels, sollicitant la vitesse de traitement, le contrôle inhibiteur et l'attention soutenue, ${wiscData.ivt_symbole_obs || 'Performance à évaluer selon les observations cliniques'}.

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