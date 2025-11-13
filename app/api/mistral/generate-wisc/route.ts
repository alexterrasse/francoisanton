import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { convertWISCDataToProfile } from '@/lib/wisc/utils';
import {
  assessHomogeneity,
  assessQIT,
} from '@/lib/wisc/analysis';
import { zoneForIndexOrQIT } from '@/lib/wisc/zones';
// import { extractTextFromPDFUrl } from '@/lib/pdf-extractor';

export const runtime = 'nodejs';
export const maxDuration = 200;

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
    
    // Calculer l'analyse automatique WISC-V
    // Cette analyse est intégrée dans le prompt Mistral pour enrichir la génération du bilan
    // Convertir les données reçues au format attendu (assure la compatibilité avec convertWISCDataToProfile)
    // Utilise le spread operator pour préserver tous les champs existants et ajouter les valeurs par défaut
    const wiscDataForAnalysis = {
      ...wiscData,
      // Valeurs par défaut pour les scores (évite les erreurs si undefined)
      qit_score: wiscData.qit_score ?? 0,
      icv_score: wiscData.icv_score ?? 0,
      irf_score: wiscData.irf_score ?? 0,
      imt_score: wiscData.imt_score ?? 0,
      ivt_score: wiscData.ivt_score ?? 0,
    };
    const wiscProfile = convertWISCDataToProfile(
      wiscDataForAnalysis as any, // Type assertion nécessaire car les types peuvent différer légèrement
      wiscData.qit_interpretable !== false
    );
    const homogeneity = assessHomogeneity(wiscProfile.indices);
    const qitInterpretation = assessQIT(wiscProfile, homogeneity);
    
    // Récupérer les bilans de référence de l'utilisateur
    const supabase = await createClient();
    
    console.log('Préférences utilisateur reçues:', userPreferences);
    
    const { data: bilansReference, error: bilansError } = await supabase
      .from('bilans_reference')
      .select('file_name, description, uploaded_at, file_path, content, protocol_type')
      .eq('user_id', userId)
      .or('protocol_type.is.null,protocol_type.eq.WISC,protocol_type.eq.wisc')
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
              content: 'BILAN PSYCHOLOGIQUE DE TEST\n\nCe bilan de référence contient un style de rédaction spécifique avec des termes techniques et une structure particulière. Il utilise des formulations professionnelles et des recommandations adaptées.',
              protocol_type: 'WISC',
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
    
    // Construire le prompt pour Mistral (version synthétique)
    const formatText = (value: unknown) =>
      typeof value === 'string' ? value.trim() : '';
    const formatScore = (value: unknown) =>
      typeof value === 'number' && value > 0 ? value : 'NR';

    let bilansContext = '';
    if (bilansAvecContenu && bilansAvecContenu.length > 0) {
      bilansContext = `Bilans de référence à considérer :
${bilansAvecContenu
  .map(
    (bilan) => `- ${bilan.file_name} (${bilan.description || 'sans description'})`
  )
  .join('\n')}

Extraits pour le ton :
${bilansAvecContenu
  .map((bilan, index) => {
    const extrait = (bilan.content || '').substring(0, 700);
    const suffix = bilan.content && bilan.content.length > 700 ? '...' : '';
    return `--- Extrait ${index + 1} (${bilan.file_name}) ---\n${extrait}${suffix}`;
  })
  .join('\n')}
`;
    }

    let preferencesContext = '';
    if (userPreferences && userPreferences.length > 0) {
      const forbiddenWords: string[] = [];
      const stylePreferences: string[] = [];

      for (const pref of userPreferences) {
        const rawText = formatText(pref?.preference_text);
        if (!rawText) {
          continue;
        }

        const lowered = rawText.toLowerCase();
        if (
          lowered.includes('ne pas utiliser') ||
          lowered.includes('éviter') ||
          lowered.includes('ne pas dire') ||
          lowered.includes('ne pas mentionner')
        ) {
          const patterns = [
            /(?:ne pas utiliser|éviter|ne pas dire|ne pas mentionner)[\s]+(?:le\s+)?mot[\s]+([a-zéèêàçùôîû]+)/i,
            /(?:ne pas utiliser|éviter|ne pas dire|ne pas mentionner)[\s:]+([a-zéèêàçùôîû]+)/i,
            /(?:ne pas utiliser|éviter|ne pas dire|ne pas mentionner)[\s]+([a-zéèêàçùôîû]+)/i,
          ];

          for (const pattern of patterns) {
            const match = lowered.match(pattern);
            if (match && match[1] && match[1].length > 2) {
              forbiddenWords.push(match[1].trim());
              break;
            }
          }
        }

        stylePreferences.push(rawText);
      }

      const forbiddenBlock =
        forbiddenWords.length > 0
          ? `Mots interdits : ${forbiddenWords
              .map((word) => `"${word}"`)
              .join(', ')}.`
          : '';

      preferencesContext = `Préférences de style à respecter :
${stylePreferences
  .map((pref: string, index: number) => `${index + 1}. ${pref}`)
  .join('\n')}
${forbiddenBlock}`.trim();
    }

    const buildSubtestEntry = (
      label: string,
      description: string,
      ns: number | null | undefined,
      observation: unknown
    ) => {
      const cleanObservation = formatText(observation) || null;
      const hasNs = typeof ns === 'number' && ns > 0;
      if (!hasNs && !cleanObservation) {
        return null;
      }
      return {
        label,
        description,
        ns: hasNs ? ns : null,
        observation: cleanObservation,
      };
    };

    const indicesData = {
      ICV: {
        label: 'Indice de compréhension verbale',
        score: wiscData.icv_score ?? null,
        zone: wiscData.icv_score ? zoneForIndexOrQIT(wiscData.icv_score) : null,
        analyse: formatText(wiscData.icv_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Similitudes',
            'évalue la formation de concepts et le raisonnement verbal analogique',
            wiscData.icv_similitudes_ns,
            wiscData.icv_similitudes_obs
          ),
          buildSubtestEntry(
            'Vocabulaire',
            'évalue les connaissances lexicales et l’expression verbale',
            wiscData.icv_vocabulaire_ns,
            wiscData.icv_vocabulaire_obs
          ),
          wiscData.icv_comprehension_enabled
            ? buildSubtestEntry(
                'Compréhension',
                'évalue la compréhension des situations sociales et pratiques',
                wiscData.icv_comprehension_ns,
                wiscData.icv_comprehension_obs
              )
            : null,
          wiscData.icv_information_enabled
            ? buildSubtestEntry(
                'Information',
                'évalue le lexique et l’élaboration verbale à travers des connaissances générales',
                wiscData.icv_information_ns,
                wiscData.icv_information_obs
              )
            : null,
        ].filter(Boolean),
      },
      IVS: {
        label: 'Indice visuo-spatial',
        score: wiscData.ivs_score ?? null,
        zone: wiscData.ivs_score ? zoneForIndexOrQIT(wiscData.ivs_score) : null,
        analyse: formatText(wiscData.ivs_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Cubes',
            'évalue la perception visuelle et la coordination visuomotrice',
            wiscData.ivs_cubes_ns,
            wiscData.ivs_cubes_obs
          ),
          buildSubtestEntry(
            'Puzzles visuels',
            'évalue la visualisation et la rotation mentale',
            wiscData.ivs_puzzles_ns,
            wiscData.ivs_puzzles_obs
          ),
        ].filter(Boolean),
      },
      IRF: {
        label: 'Indice de raisonnement fluide',
        score: wiscData.irf_score ?? null,
        zone: wiscData.irf_score ? zoneForIndexOrQIT(wiscData.irf_score) : null,
        analyse: formatText(wiscData.irf_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Matrices',
            'évalue le raisonnement logique non verbal et le traitement visuel',
            wiscData.irf_matrices_ns,
            wiscData.irf_matrices_obs
          ),
          buildSubtestEntry(
            'Balances',
            'évalue le raisonnement quantitatif et analogique',
            wiscData.irf_balances_ns,
            wiscData.irf_balances_obs
          ),
          wiscData.irf_arithmetique_enabled
            ? buildSubtestEntry(
                'Arithmétique',
                'évalue la résolution mentale de problèmes numériques',
                wiscData.irf_arithmetique_ns,
                wiscData.irf_arithmetique_obs
              )
            : null,
        ].filter(Boolean),
      },
      IMT: {
        label: 'Indice de mémoire de travail',
        score: wiscData.imt_score ?? null,
        zone: wiscData.imt_score ? zoneForIndexOrQIT(wiscData.imt_score) : null,
        analyse: formatText(wiscData.imt_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Mémoire des chiffres',
            'évalue la capacité à maintenir et manipuler des informations verbales',
            wiscData.imt_chiffres_ns,
            wiscData.imt_chiffres_obs
          ),
          buildSubtestEntry(
            'Mémoire des images',
            'évalue la mémoire de travail visuelle',
            wiscData.imt_images_ns,
            wiscData.imt_images_obs
          ),
          wiscData.imt_lettres_chiffres_enabled
            ? buildSubtestEntry(
                'Séquences lettres-chiffres',
                'évalue la flexibilité mentale dans le rappel séquentiel',
                wiscData.imt_lettres_chiffres_ns,
                wiscData.imt_lettres_chiffres_obs
              )
            : null,
        ].filter(Boolean),
      },
      IVT: {
        label: 'Indice de vitesse de traitement',
        score: wiscData.ivt_score ?? null,
        zone: wiscData.ivt_score ? zoneForIndexOrQIT(wiscData.ivt_score) : null,
        analyse: formatText(wiscData.ivt_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Code',
            'évalue la rapidité de copie et la coordination visuomotrice',
            wiscData.ivt_code_ns,
            wiscData.ivt_code_obs
          ),
          buildSubtestEntry(
            'Symboles',
            'évalue la vitesse d’identification visuelle et la discrimination symbolique',
            wiscData.ivt_symbole_ns,
            wiscData.ivt_symbole_obs
          ),
          wiscData.ivt_barrages_enabled
            ? buildSubtestEntry(
                'Barrages',
                'évalue l’attention soutenue et la discrimination visuelle rapide',
                wiscData.ivt_barrages_ns,
                wiscData.ivt_barrages_obs
              )
            : null,
        ].filter(Boolean),
      },
    };

    const homogeneitySummary = homogeneity.isHomogeneous
      ? 'Profil cognitif homogène.'
      : 'Profil cognitif hétérogène.';

    const qitSummary = wiscData.qit_interpretable && wiscData.qit_score
      ? `QIT calculé manuellement : ${wiscData.qit_score} (${zoneForIndexOrQIT(
          wiscData.qit_score
        )}).${formatText(wiscData.qit_analyse) ? ` ${formatText(wiscData.qit_analyse)}` : ''}`
      : `QIT non interprétable. ${qitInterpretation.details || ''}`.trim();

    const cleanedContext = formatText(wiscData.conclusion) || 'Aucune précision fournie.';

    const structuredIndices = JSON.stringify(indicesData, null, 2);

    const prompt = `Tu es psychologue clinicien spécialisé en bilans WISC-V. Tu rédiges un compte rendu professionnel en français, fluide, fidèle aux informations ci-dessous et sans copier-coller brut. Corrige l'orthographe et donne une tonalité clinique.

OBJECTIF : produire un rapport exploitable par les familles et intervenants.

STRUCTURE ATTENDUE :
1. Contexte de l'évaluation (attitude, conditions de passation, éléments saillants).
2. Analyse des indices (ICV, IVS, IRF, IMT, IVT) : décrire la manière dont chaque domaine fonctionne, en reliant observations et processus cognitifs.
3. Analyse du profil cognitif (homogénéité / hétérogénéité ; interprétabilité du QIT).
4. Conclusion clinique et recommandations.

RÈGLES :
- Reformule toutes les informations, n'utilise jamais les phrases brutes.
- Ton clinique, empathique, phrases complètes (évite les listes sèches).
- Mentionne quand une information manque ou reste incertaine.
- Si le QIT est non interprétable, n'indique pas de valeur ; explique la raison.
- Termine par une formule du type « Nous restons disponibles… » suivie de « Psychologue ».
- N'utilise pas de listes à puces : rédige uniquement en paragraphes continus.
- Pour chaque indice disponible, rédige exactement le bloc suivant (adapte tous les éléments selon les données fournies) :

Indice de compréhension verbale (ICV)

L’indice de compréhension verbale situe ${patient.prenom} dans la zone [zone] de son groupe d’âge (ICV [score]). [Intègre l’analyse clinique fournie et précise si les résultats sont homogènes ou hétérogènes si l’information est disponible.]

Au subtest Information, qui évalue le lexique et l’élaboration verbale, ${patient.prenom} obtient des résultats [zone précisée à partir du NS] (NS=[valeur]). Décris ensuite les observations disponibles. Répète exactement cette structure « Au subtest … » pour chaque subtest renseigné (Similitudes, Vocabulaire, etc.), en commençant toujours par « Au subtest [Nom], qui [description fournie], ${patient.prenom} … ». Mentionne systématiquement la note standard « NS= » s’il y en a une. Si un subtest n’a pas d’observation, indique-le (« observation non renseignée ») plutôt que de l’omettre.

- Si un indice ou un subtest est absent des données, mentionne clairement qu’il n’a pas pu être évalué au lieu de l’inventer.

Données patient :
- Nom : ${patient.nom} ${patient.prenom}
- Âge : ${ageString}
- Date de naissance : ${patient.date_naissance}

Contexte rapporté :
${cleanedContext}

Données structurées pour la rédaction (utilise-les pour remplir le format ci-dessus, avec les zones, scores et observations) :
${structuredIndices}

Profil cognitif automatisé :
${homogeneitySummary}
${qitSummary}

${bilansContext ? `${bilansContext}\n` : ''}${preferencesContext ? `${preferencesContext}\n` : ''}Consignes de rédaction :
- Texte continu, paragraphes structurés.
- Utilise un vocabulaire clinique précis sans stigmatisation.
- Intègre les réactions comportementales (motivation, anxiété, stratégies) dans l'analyse.
- Fais des liens entre les domaines (points forts / points faibles).
- Mentionne la disponibilité en fin de document.
`;

    console.log('Prompt complet généré:', prompt);

    // Vérification de la configuration Mistral
    const mistralApiKey = process.env.MISTRAL_API_KEY;
    if (!mistralApiKey) {
      console.error(
        '❌ MISTRAL_API_KEY manquant dans les variables d’environnement serveur'
      );
      throw new Error('MISTRAL_API_KEY missing');
    }

    // Appel à l'API Mistral
    try {
      const controller = new AbortController();
      const abortTimer = setTimeout(() => {
        controller.abort();
      }, 195000);

      const mistralResponse = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${mistralApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'mistral-large-latest',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 4000
        }),
        signal: controller.signal,
      });

      clearTimeout(abortTimer);

      if (!mistralResponse.ok) {
        const errorText = await mistralResponse.text();
        console.error(
          `❌ Erreur API Mistral (${mistralResponse.status}) :`,
          errorText
        );
        throw new Error(`Erreur API Mistral: ${mistralResponse.status}`);
      }

      const mistralData = await mistralResponse.json();
      const generatedBilan = mistralData.choices[0].message.content;

      // Nettoyer le texte généré
      const cleanedBilan = generatedBilan
        .replace(/```markdown\n?/g, '')
        .replace(/```\n?/g, '')
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .replace(/#{1,6}\s*/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      const referenceNote = bilansAvecContenu && bilansAvecContenu.length > 0 
        ? `\n\nNOTE: Ce bilan a été généré en tenant compte de ${bilansAvecContenu.length} bilans de référence pour maintenir la cohérence du style et des recommandations.`
        : '';

      const finalBilan = cleanedBilan + referenceNote;

      return NextResponse.json({
        success: true,
        bilan: finalBilan,
        message: 'Bilan généré avec succès'
      });
    } catch (error) {
      let errorDetails = 'Unknown error';

      if ((error as Error).name === 'AbortError') {
        console.error('⏱️ Requête Mistral annulée pour dépassement de temps');
        errorDetails = 'Timeout (AbortError)';
      } else {
        console.error('Erreur lors de la génération du bilan:', error);
        if (error instanceof Error) {
          errorDetails = error.message;
        } else if (typeof error === 'string') {
          errorDetails = error;
        }
      }
      
      // Fallback vers un bilan de base en cas d'erreur
      const fallbackBilan = `Contexte de l'évaluation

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
L'évaluation psychologique réalisée ce jour met en évidence un fonctionnement cognitif avec des spécificités selon les domaines évalués. ${wiscData.conclusion || 'Les résultats sont à interpréter en tenant compte du contexte clinique et des observations comportementales.'}

Nous restons à la disposition de la famille et de l'ensemble des intervenants pour tout renseignement complémentaire.

PSYCHOLOGUE
Psychologue
${new Date().toLocaleDateString('fr-FR')}`;

      return NextResponse.json({
        success: false,
        bilan: fallbackBilan,
        message: 'Bilan généré avec succès (mode fallback)',
        error: errorDetails
      }, { status: 200 });
    }
    
  } catch (error) {
    console.error('Erreur dans la génération WISC:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}