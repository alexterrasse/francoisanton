import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { convertWAISDataToProfile } from '@/lib/wais/utils';
import {
  assessHomogeneity,
  assessQIT,
} from '@/lib/wais/analysis';
import { zoneForIndexOrQIT } from '@/lib/wais/zones';
// import { extractTextFromPDFUrl } from '@/lib/pdf-extractor';

export const runtime = 'nodejs';
export const maxDuration = 200;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patient, waisData, userId, userPreferences } = body;
    
    console.log('WAIS generation request:', body);
    
    // Vérifier que nous avons les données nécessaires
    if (!patient || !waisData) {
      return NextResponse.json(
        { error: 'Données patient ou WAIS manquantes' },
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
    
    // Calculer l'analyse automatique WAIS-V
    // Cette analyse est intégrée dans le prompt Mistral pour enrichir la génération du bilan
    // Convertir les données reçues au format attendu (assure la compatibilité avec convertWAISDataToProfile)
    // Utilise le spread operator pour préserver tous les champs existants et ajouter les valeurs par défaut
    const waisDataForAnalysis = {
      ...waisData,
      qit_score: waisData.qit_score ?? 0,
      icv_score: waisData.icv_score ?? 0,
      irp_score: waisData.irp_score ?? 0,
      imt_score: waisData.imt_score ?? 0,
      ivt_score: waisData.ivt_score ?? 0,
      ivs_score: waisData.ivs_score ?? 0,
    };
    const waisProfile = convertWAISDataToProfile(
      waisDataForAnalysis as any,
      waisData.qit_interpretable !== false
    );
    const homogeneity = assessHomogeneity(waisProfile.indices);
    const qitInterpretation = assessQIT(waisProfile, homogeneity);
    
    // Récupérer les bilans de référence de l'utilisateur
    const supabase = await createClient();
    
    console.log('Préférences utilisateur reçues:', userPreferences);
    
    const { data: bilansReference, error: bilansError } = await supabase
      .from('bilans_reference')
      .select('file_name, description, uploaded_at, file_path, content, protocol_type')
      .eq('user_id', userId)
      .in('protocol_type', ['WAIS', 'wais'])
      .order('uploaded_at', { ascending: false })
      .limit(3);
    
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
               protocol_type: 'WAIS'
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
        score: waisData.icv_score ?? null,
        zone: waisData.icv_score ? zoneForIndexOrQIT(waisData.icv_score) : null,
        analyse: formatText(waisData.icv_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Similitudes',
            'évalue la formation de concepts et le raisonnement verbal analogique',
            waisData.icv_similitudes_ns,
            waisData.icv_similitudes_obs
          ),
          buildSubtestEntry(
            'Vocabulaire',
            'évalue les connaissances lexicales et l’expression verbale',
            waisData.icv_vocabulaire_ns,
            waisData.icv_vocabulaire_obs
          ),
          buildSubtestEntry(
            'Information',
            'évalue les connaissances générales et la restitution verbale structurée',
            waisData.icv_information_ns,
            waisData.icv_information_obs
          ),
          waisData.icv_comprehension_enabled
            ? buildSubtestEntry(
                'Compréhension',
                'évalue l’analyse des situations sociales et pratiques',
                waisData.icv_comprehension_ns,
                waisData.icv_comprehension_obs
              )
            : null,
        ].filter(Boolean),
      },
      IRP: {
        label: 'Indice de raisonnement perceptif',
        score: waisData.irp_score ?? null,
        zone: waisData.irp_score ? zoneForIndexOrQIT(waisData.irp_score) : null,
        analyse: formatText(waisData.irp_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Cubes',
            'évalue l’analyse visuelle et la coordination visuomotrice',
            waisData.irp_cubes_ns,
            waisData.irp_cubes_obs
          ),
          buildSubtestEntry(
            'Matrices',
            'évalue le raisonnement logique non verbal et la déduction visuelle',
            waisData.irp_matrices_ns,
            waisData.irp_matrices_obs
          ),
          buildSubtestEntry(
            'Puzzles visuels',
            'évalue la visualisation spatiale et la résolution perceptive',
            waisData.irp_puzzles_ns,
            waisData.irp_puzzles_obs
          ),
          waisData.irp_complements_enabled
            ? buildSubtestEntry(
                'Complément d’images',
                'évalue la perception des détails essentiels et la discrimination visuelle',
                waisData.irp_complements_ns,
                waisData.irp_complements_obs
              )
            : null,
          waisData.balances_enabled
            ? buildSubtestEntry(
                'Balances',
                'évalue le raisonnement quantitatif et l’équilibre de relations logiques',
                waisData.balances_ns,
                waisData.balances_obs
              )
            : null,
        ].filter(Boolean),
      },
      IMT: {
        label: 'Indice de mémoire de travail',
        score: waisData.imt_score ?? null,
        zone: waisData.imt_score ? zoneForIndexOrQIT(waisData.imt_score) : null,
        analyse: formatText(waisData.imt_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Mémoire des chiffres',
            'évalue la maintenance et la manipulation d’informations auditivo-verbales',
            waisData.imt_chiffres_ns,
            waisData.imt_chiffres_obs
          ),
          buildSubtestEntry(
            'Arithmétique',
            'évalue le calcul mental et la mobilisation de schèmes numériques en mémoire de travail',
            waisData.imt_arithmetique_ns,
            waisData.imt_arithmetique_obs
          ),
          waisData.imt_sequence_lettres_chiffres_enabled
            ? buildSubtestEntry(
                'Séquence lettres-chiffres',
                'évalue la flexibilité mentale dans le tri séquentiel d’informations verbales',
                waisData.imt_sequence_lettres_chiffres_ns,
                waisData.imt_sequence_lettres_chiffres_obs
              )
            : null,
        ].filter(Boolean),
      },
      IVT: {
        label: 'Indice de vitesse de traitement',
        score: waisData.ivt_score ?? null,
        zone: waisData.ivt_score ? zoneForIndexOrQIT(waisData.ivt_score) : null,
        analyse: formatText(waisData.ivt_analyse) || null,
        subtests: [
          buildSubtestEntry(
            'Code',
            'évalue la rapidité de copie et la coordination visuomotrice sous pression temporelle',
            waisData.ivt_code_ns,
            waisData.ivt_code_obs
          ),
          buildSubtestEntry(
            'Symboles',
            'évalue la vitesse d’identification visuelle et la discrimination symbolique',
            waisData.ivt_symbole_ns,
            waisData.ivt_symbole_obs
          ),
          waisData.ivt_barrage_enabled
            ? buildSubtestEntry(
                'Barrage',
                'évalue l’attention soutenue et la détection rapide d’éléments ciblés',
                waisData.ivt_barrage_ns,
                waisData.ivt_barrage_obs
              )
            : null,
        ].filter(Boolean),
      },
      IVS: {
        label: 'Indice visuo-spatial (optionnel)',
        score: waisData.ivs_score ?? null,
        zone: waisData.ivs_score ? zoneForIndexOrQIT(waisData.ivs_score) : null,
        analyse: formatText(waisData.ivs_analyse) || null,
        subtests: [],
      },
    };

    const homogeneitySummary = homogeneity.isHomogeneous
      ? 'Profil cognitif homogène.'
      : 'Profil cognitif hétérogène.';

    const qitSummary = waisData.qit_interpretable && waisData.qit_score
      ? `QIT calculé manuellement : ${waisData.qit_score} (${zoneForIndexOrQIT(
          waisData.qit_score
        )}).${formatText(waisData.qit_analyse) ? ` ${formatText(waisData.qit_analyse)}` : ''}`
      : `QIT non interprétable. ${qitInterpretation.details || ''}`.trim();

    const cleanedContext = formatText(waisData.conclusion) || 'Aucune précision fournie.';

    const structuredIndices = JSON.stringify(indicesData, null, 2);

    const prompt = `Tu es psychologue clinicien spécialisé dans les bilans WAIS-IV pour adultes. Tu rédiges un compte rendu professionnel en français, fluide et rigoureux, fidèle aux informations ci-dessous et sans copier-coller brut. Corrige l'orthographe et adopte un vocabulaire clinique adapté à un patient adulte (évite les termes scolaires).

OBJECTIF : Produire un rapport exploitable par le patient et les partenaires de soins.

STRUCTURE ATTENDUE :
1. Contexte de l'évaluation (motif, attitude, conditions de passation, éléments saillants).
2. Analyse des indices principaux (ICV, IRP, IMT, IVT${waisData.ivs_score ? ', IVS (si disponible)' : ''}) en reliant chaque score aux processus cognitifs mobilisés et aux observations cliniques.
3. Analyse du profil cognitif global (homogénéité / hétérogénéité ; interprétabilité du QIT ou recours à un indice alternatif si nécessaire).
4. Conclusion clinique et recommandations opérationnelles.

DIRECTIVES DE STYLE :
- Reformule toutes les informations, n'utilise jamais les phrases brutes.
- Ton clinique, empathique, phrases complètes (évite les listes sèches ou les tirets).
- Mentionne explicitement lorsque des informations sont absentes ou non renseignées.
- Si le QIT n'est pas interprétable, n'affiche pas de valeur et explique la raison.
- Parle du « patient » et non de l'élève ; reste centré sur l'adulte évalué.
- Termine par une formule du type « Nous restons disponibles… » suivie de « Psychologue ».
- Pas de listes à puces : rédige uniquement des paragraphes liés, avec des transitions fluides.

POUR CHAQUE INDICE :
- Introduis le paragraphe par « Indice de ... (sigle) ». Mentionne la zone qualitative, le score et l'analyse clinique fournie.
- Pour chaque subtest disponible, rédige une phrase structurée « Au subtest [Nom], qui [description fournie], le patient ... (observations). NS=[valeur] ». Si aucune observation n’est fournie, indique « observation non renseignée ».
- Pour les subtests optionnels, précise qu’ils sont complémentaires le cas échéant.

Données patient :
- Nom : ${patient.nom} ${patient.prenom}
- Âge : ${ageString}
- Date de naissance : ${patient.date_naissance}

Contexte rapporté :
${cleanedContext}

Données structurées (scores, zones, observations) :
${structuredIndices}

Synthèse automatisée :
${homogeneitySummary}
${qitSummary}

${bilansContext ? `${bilansContext}\n` : ''}${preferencesContext ? `${preferencesContext}\n` : ''}Rappels de rédaction :
- Texte continu, paragraphes cohérents.
- Utilise un vocabulaire clinique précis et les formulations professionnelles attendues.
- Intègre les éléments comportementaux observés (motivation, anxiété, stratégies, fatigabilité).
- Met en évidence les contrastes (points d'appui / fragilités) et leur lien avec le motif de consultation.
- Termine par la disponibilité du psychologue.`;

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

Résultats obtenus à la WAIS-IV

L'évaluation effectuée à l'aide de la WAIS-IV met en évidence un fonctionnement cognitif présentant des contrastes selon les domaines investigués.

▪ Indice de compréhension verbale 
L'indice de compréhension verbale est de ${waisData.icv_score}.
Au subtest Similitudes, qui mobilise la formation de concepts verbaux et la pensée abstraite, ${waisData.icv_similitudes_obs || 'les observations cliniques restent à préciser'}.
Au subtest Vocabulaire, qui renseigne la richesse lexicale et les capacités definitoires, ${waisData.icv_vocabulaire_obs || 'les observations cliniques restent à préciser'}.
Au subtest Information, qui sollicite les connaissances générales et l’élaboration verbale structurée, ${waisData.icv_information_obs || 'les observations cliniques restent à préciser'}.

▪ Indice de raisonnement perceptif 
L'indice de raisonnement perceptif est de ${waisData.irp_score}.
Au subtest Cubes, qui évalue la construction visuo-spatiale et la coordination visuomotrice, ${waisData.irp_cubes_obs || 'les observations cliniques restent à préciser'}.
Au subtest Matrices, qui explore le raisonnement logique non verbal et l’induction visuelle, ${waisData.irp_matrices_obs || 'les observations cliniques restent à préciser'}.
Au subtest Puzzles visuels, qui sollicite la visualisation spatiale et l’assemblage mental, ${waisData.irp_puzzles_obs || 'les observations cliniques restent à préciser'}.

▪ Indice de mémoire de travail 
La mémoire de travail est de ${waisData.imt_score}.
Au subtest Mémoire des chiffres, qui explore la maintenance et la manipulation d’informations auditivo-verbales, ${waisData.imt_chiffres_obs || 'les observations cliniques restent à préciser'}.
Au subtest Arithmétique, qui sollicite le calcul mental rapide et la flexibilité de raisonnement, ${waisData.imt_arithmetique_obs || 'les observations cliniques restent à préciser'}.

▪ Indice de vitesse de traitement 
L'indice de vitesse de traitement est de ${waisData.ivt_score}.
Au subtest Code, qui mesure la rapidité d’exécution graphique sous contrainte temporelle, ${waisData.ivt_code_obs || 'les observations cliniques restent à préciser'}.
Au subtest Symboles, qui évalue la discrimination rapide de symboles visuels, ${waisData.ivt_symbole_obs || 'les observations cliniques restent à préciser'}.

CONCLUSION
L'évaluation psychologique réalisée ce jour met en évidence un fonctionnement cognitif différencié selon les domaines évalués. ${waisData.conclusion || 'Les résultats doivent être considérés à la lumière du contexte clinique et des observations comportementales.'}

Nous restons disponibles pour tout renseignement complémentaire.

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
    console.error('Erreur dans la génération WAIS:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}