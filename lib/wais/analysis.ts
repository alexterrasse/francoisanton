/**
 * Fonctions d'analyse automatique WAIS-IV
 */

import type {
  WaisIndices,
  WaisSubtest,
  WaisProfile,
  StrengthWeakness,
  HomogeneityResult,
  QITInterpretation,
} from './types';
import {
  ABSOLUTE_STRONG_INDEX,
  ABSOLUTE_VERY_STRONG_INDEX,
  ABSOLUTE_WEAK_INDEX,
  ABSOLUTE_VERY_WEAK_INDEX,
  ABSOLUTE_STRONG_SUBTEST,
  ABSOLUTE_VERY_STRONG_SUBTEST,
  ABSOLUTE_WEAK_SUBTEST,
  ABSOLUTE_VERY_WEAK_SUBTEST,
  RELATIVE_THRESHOLD_SUBTEST,
  RELATIVE_THRESHOLD_INDEX,
  RELATIVE_MARKED_THRESHOLD,
  HETEROGENEITY_MAX_MIN_DIFF,
  HETEROGENEITY_PAIRWISE_THRESHOLD,
} from './constants';
import { zoneForIndexOrQIT, zoneForSubtest } from './zones';

/**
 * Calcule la moyenne des indices primaires (hors QIT)
 */
export function computeMeanIndex(indices: WaisIndices): number {
  const primaries: number[] = [];
  if (indices.ICV !== null) primaries.push(indices.ICV);
  if (indices.IRP !== null) primaries.push(indices.IRP);
  if (indices.IMT !== null) primaries.push(indices.IMT);
  if (indices.IVT !== null) primaries.push(indices.IVT);

  if (primaries.length === 0) return 0;
  return primaries.reduce((sum, val) => sum + val, 0) / primaries.length;
}

/**
 * Calcule la moyenne des sous-tests
 */
export function computeMeanSubtest(subtests: WaisSubtest[]): number {
  if (subtests.length === 0) return 0;
  const sum = subtests.reduce((acc, subtest) => acc + subtest.score, 0);
  return sum / subtests.length;
}

/**
 * Qualifie les forces et faiblesses (absolues et relatives)
 */
export function qualifyStrengthsWeaknesses(
  profile: WaisProfile
): StrengthWeakness[] {
  const results: StrengthWeakness[] = [];
  const meanIndex = computeMeanIndex(profile.indices);
  const meanSubtest = computeMeanSubtest(profile.subtests);

  // Analyse des indices (absolu)
  const indexKeys: Array<{ key: string; value: number | null }> = [
    { key: 'ICV', value: profile.indices.ICV },
    { key: 'IRP', value: profile.indices.IRP },
    { key: 'IMT', value: profile.indices.IMT },
    { key: 'IVT', value: profile.indices.IVT },
  ];

  for (const { key, value } of indexKeys) {
    if (value === null) continue;

    const zone = zoneForIndexOrQIT(value);

    // Absolu
    if (value >= ABSOLUTE_VERY_STRONG_INDEX) {
      results.push({
        target: 'index',
        key,
        kind: 'absolu',
        polarity: 'fort',
        value,
        zone,
      });
    } else if (value >= ABSOLUTE_STRONG_INDEX) {
      results.push({
        target: 'index',
        key,
        kind: 'absolu',
        polarity: 'fort',
        value,
        zone,
      });
    } else if (value <= ABSOLUTE_VERY_WEAK_INDEX) {
      results.push({
        target: 'index',
        key,
        kind: 'absolu',
        polarity: 'faible',
        value,
        zone,
      });
    } else if (value <= ABSOLUTE_WEAK_INDEX) {
      results.push({
        target: 'index',
        key,
        kind: 'absolu',
        polarity: 'faible',
        value,
        zone,
      });
    }

    // Relatif
    if (meanIndex > 0) {
      const delta = value - meanIndex;
      const absDelta = Math.abs(delta);

      if (absDelta >= RELATIVE_MARKED_THRESHOLD) {
        results.push({
          target: 'index',
          key,
          kind: 'relatif marqué',
          polarity: delta > 0 ? 'fort' : 'faible',
          value,
          delta: Math.round(delta),
          zone,
        });
      } else if (absDelta >= RELATIVE_THRESHOLD_INDEX) {
        results.push({
          target: 'index',
          key,
          kind: 'relatif',
          polarity: delta > 0 ? 'fort' : 'faible',
          value,
          delta: Math.round(delta),
          zone,
        });
      }
    }
  }

  // Analyse des sous-tests (absolu)
  for (const subtest of profile.subtests) {
    if (subtest.score === 0) continue; // Ignorer les scores non renseignés

    const zone = zoneForSubtest(subtest.score);

    // Absolu
    if (subtest.score >= ABSOLUTE_VERY_STRONG_SUBTEST) {
      results.push({
        target: 'subtest',
        key: subtest.key,
        kind: 'absolu',
        polarity: 'fort',
        value: subtest.score,
        zone,
      });
    } else if (subtest.score >= ABSOLUTE_STRONG_SUBTEST) {
      results.push({
        target: 'subtest',
        key: subtest.key,
        kind: 'absolu',
        polarity: 'fort',
        value: subtest.score,
        zone,
      });
    } else if (subtest.score <= ABSOLUTE_VERY_WEAK_SUBTEST) {
      results.push({
        target: 'subtest',
        key: subtest.key,
        kind: 'absolu',
        polarity: 'faible',
        value: subtest.score,
        zone,
      });
    } else if (subtest.score <= ABSOLUTE_WEAK_SUBTEST) {
      results.push({
        target: 'subtest',
        key: subtest.key,
        kind: 'absolu',
        polarity: 'faible',
        value: subtest.score,
        zone,
      });
    }

    // Relatif
    if (meanSubtest > 0) {
      const delta = subtest.score - meanSubtest;
      const absDelta = Math.abs(delta);

      if (absDelta >= RELATIVE_MARKED_THRESHOLD) {
        results.push({
          target: 'subtest',
          key: subtest.key,
          kind: 'relatif marqué',
          polarity: delta > 0 ? 'fort' : 'faible',
          value: subtest.score,
          delta: Math.round(delta),
          zone,
        });
      } else if (absDelta >= RELATIVE_THRESHOLD_SUBTEST) {
        results.push({
          target: 'subtest',
          key: subtest.key,
          kind: 'relatif',
          polarity: delta > 0 ? 'fort' : 'faible',
          value: subtest.score,
          delta: Math.round(delta),
          zone,
        });
      }
    }
  }

  return results;
}

/**
 * Évalue l'homogénéité du profil (indices primaires)
 */
export function assessHomogeneity(
  indices: WaisIndices,
  strictHomogeneity: boolean = true
): HomogeneityResult {
  const primaries: number[] = [];
  if (indices.ICV !== null) primaries.push(indices.ICV);
  if (indices.IRP !== null) primaries.push(indices.IRP);
  if (indices.IMT !== null) primaries.push(indices.IMT);
  if (indices.IVT !== null) primaries.push(indices.IVT);

  if (primaries.length < 2) {
    return {
      isHomogeneous: true,
      maxMinDiff: 0,
      pairwise15OrMore: 0,
      details: 'Données insuffisantes pour évaluer l\'homogénéité',
    };
  }

  const max = Math.max(...primaries);
  const min = Math.min(...primaries);
  const maxMinDiff = max - min;

  // Compter les paires avec écart ≥ 15
  let pairwise15OrMore = 0;
  for (let i = 0; i < primaries.length; i++) {
    for (let j = i + 1; j < primaries.length; j++) {
      if (Math.abs(primaries[i] - primaries[j]) >= HETEROGENEITY_PAIRWISE_THRESHOLD) {
        pairwise15OrMore++;
      }
    }
  }

  let isHomogeneous: boolean;
  if (strictHomogeneity) {
    // Hétérogène si max-min ≥ 23 OU ≥ 2 paires ≥ 15
    isHomogeneous = !(
      maxMinDiff >= HETEROGENEITY_MAX_MIN_DIFF || pairwise15OrMore >= 2
    );
  } else {
    // Hétérogène si max-min ≥ 23 uniquement
    isHomogeneous = maxMinDiff < HETEROGENEITY_MAX_MIN_DIFF;
  }

  const details = isHomogeneous
    ? `Profil homogène (écart maximal ${maxMinDiff} points entre indices)`
    : `Profil hétérogène (écart maximal ${maxMinDiff} points entre indices${pairwise15OrMore >= 2 ? ` ; ${pairwise15OrMore} écarts ≥ 15` : ''})`;

  return {
    isHomogeneous,
    maxMinDiff,
    pairwise15OrMore,
    details,
  };
}

/**
 * Évalue si le QIT est interprétable
 */
export function assessQIT(
  profile: WaisProfile,
  hom: HomogeneityResult
): QITInterpretation {
  if (!profile.passationValide) {
    return {
      interpretable: false,
      reason: 'passation_invalide',
      recommendGAI: false,
      details:
        'Le QIT n\'est pas interprétable car la passation n\'est pas considérée comme valide',
    };
  }

  if (!hom.isHomogeneous) {
    // Vérifier si on peut recommander GAI
    const indices = profile.indices;
    const verbalSpatial = [
      indices.ICV ?? 0,
      indices.IRP ?? 0,
    ].filter((v) => v > 0);
    const memorySpeed = [
      indices.IMT ?? 0,
      indices.IVT ?? 0,
    ].filter((v) => v > 0);

    const meanVerbalSpatial =
      verbalSpatial.length > 0
        ? verbalSpatial.reduce((a, b) => a + b, 0) / verbalSpatial.length
        : 0;
    const meanMemorySpeed =
      memorySpeed.length > 0
        ? memorySpeed.reduce((a, b) => a + b, 0) / memorySpeed.length
        : 0;

    const recommendGAI =
      meanVerbalSpatial > 0 &&
      meanMemorySpeed > 0 &&
      Math.abs(meanVerbalSpatial - meanMemorySpeed) >= 10;

    return {
      interpretable: false,
      reason: 'hétérogène',
      recommendGAI,
      details: `Profil hétérogène : le QIT n'est pas interprétable comme estimation unitaire de l'efficience globale${recommendGAI ? (meanVerbalSpatial > meanMemorySpeed ? ' ; au regard du contraste ICV/IRP > IMT/IVT, il est recommandé d\'utiliser l\'IAG/GAI' : ' ; au regard du contraste IMT/IVT > ICV/IRP, il est recommandé d\'utiliser l\'IAG/GAI') : ''}`,
    };
  }

  return {
    interpretable: true,
    reason: 'homogène',
    recommendGAI: false,
    details:
      'Profil homogène : le QIT est interprétable comme estimation de l\'efficience globale',
  };
}

