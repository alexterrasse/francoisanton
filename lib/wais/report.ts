/**
 * Génération de texte de rapport standardisé pour WAIS-IV
 */

import type { WaisProfile, ReportBlocks, StrengthWeakness } from './types';
import {
  qualifyStrengthsWeaknesses,
  assessHomogeneity,
  assessQIT,
  computeMeanIndex,
  computeMeanSubtest,
} from './analysis';
import { zoneForIndexOrQIT, zoneForSubtest } from './zones';

/**
 * Construit le bloc de rapport complet
 */
export function buildWaisReport(profile: WaisProfile): ReportBlocks {
  const strengthsWeaknesses = qualifyStrengthsWeaknesses(profile);
  const homogeneity = assessHomogeneity(profile.indices);
  const qitInterpretation = assessQIT(profile, homogeneity);

  const resumeGlobal = buildResumeGlobal(profile, strengthsWeaknesses);
  const forcesFaiblesses = buildForcesFaiblesses(strengthsWeaknesses);
  const homogeneiteQIT = buildHomogeneiteQIT(
    profile,
    homogeneity,
    qitInterpretation
  );

  return {
    resumeGlobal,
    forcesFaiblesses,
    homogeneiteQIT,
  };
}

/**
 * Construit le résumé global (3-5 lignes)
 */
function buildResumeGlobal(
  profile: WaisProfile,
  strengthsWeaknesses: StrengthWeakness[]
): string {
  const indices = profile.indices;
  const zones: string[] = [];

  if (indices.ICV !== null) {
    zones.push(`ICV (${zoneForIndexOrQIT(indices.ICV)})`);
  }
  if (indices.IRP !== null) {
    zones.push(`IRP (${zoneForIndexOrQIT(indices.IRP)})`);
  }
  if (indices.IMT !== null) {
    zones.push(`IMT (${zoneForIndexOrQIT(indices.IMT)})`);
  }
  if (indices.IVT !== null) {
    zones.push(`IVT (${zoneForIndexOrQIT(indices.IVT)})`);
  }
  if (indices.IVS !== undefined && indices.IVS !== null) {
    zones.push(`IVS (${zoneForIndexOrQIT(indices.IVS)})`);
  }

  // Déterminer la zone globale dominante
  const validIndices = [
    indices.ICV,
    indices.IRP,
    indices.IMT,
    indices.IVT,
    indices.IVS ?? null,
  ].filter((v): v is number => v !== null);

  if (validIndices.length === 0) {
    return 'Les indices n\'ont pas été renseignés.';
  }

  const meanIndex = validIndices.reduce((a, b) => a + b, 0) / validIndices.length;
  const globalZone = zoneForIndexOrQIT(Math.round(meanIndex));

  // Identifier les points d'appui et les faiblesses
  const strongIndices = strengthsWeaknesses
    .filter((sw) => sw.target === 'index' && sw.polarity === 'fort')
    .map((sw) => sw.key);
  const weakIndices = strengthsWeaknesses
    .filter((sw) => sw.target === 'index' && sw.polarity === 'faible')
    .map((sw) => sw.key);

  let text = `Les indices se situent globalement dans la zone ${globalZone.toLowerCase()}.`;

  if (strongIndices.length > 0 || weakIndices.length > 0) {
    const parts: string[] = [];
    if (strongIndices.length > 0) {
      parts.push(
        `des points d'appui en ${strongIndices.join(', ')}`
      );
    }
    if (weakIndices.length > 0) {
      parts.push(
        `des performances plus modestes en ${weakIndices.join(', ')}`
      );
    }
    if (parts.length > 0) {
      text += ` Le profil présente ${parts.join(' et ')}.`;
    }
  }

  return text;
}

/**
 * Construit le bloc forces/faiblesses
 */
function buildForcesFaiblesses(
  strengthsWeaknesses: StrengthWeakness[]
): string {
  // Séparer par type
  const absoluteForces: StrengthWeakness[] = [];
  const absoluteWeaknesses: StrengthWeakness[] = [];
  const relativeForces: StrengthWeakness[] = [];
  const relativeWeaknesses: StrengthWeakness[] = [];
  const markedForces: StrengthWeakness[] = [];
  const markedWeaknesses: StrengthWeakness[] = [];

  for (const sw of strengthsWeaknesses) {
    if (sw.kind === 'absolu') {
      if (sw.polarity === 'fort') {
        absoluteForces.push(sw);
      } else {
        absoluteWeaknesses.push(sw);
      }
    } else if (sw.kind === 'relatif marqué') {
      if (sw.polarity === 'fort') {
        markedForces.push(sw);
      } else {
        markedWeaknesses.push(sw);
      }
    } else {
      if (sw.polarity === 'fort') {
        relativeForces.push(sw);
      } else {
        relativeWeaknesses.push(sw);
      }
    }
  }

  const parts: string[] = [];

  // Forces absolues
  if (absoluteForces.length > 0) {
    const indexForces = absoluteForces
      .filter((sw) => sw.target === 'index')
      .map((sw) => `${sw.key} (${sw.value})`);
    const subtestForces = absoluteForces
      .filter((sw) => sw.target === 'subtest')
      .map((sw) => `${sw.key} (${sw.value})`);

    const forceItems: string[] = [];
    if (indexForces.length > 0) {
      forceItems.push(`indices ${indexForces.join(', ')}`);
    }
    if (subtestForces.length > 0) {
      forceItems.push(`sous-tests ${subtestForces.join(', ')}`);
    }
    if (forceItems.length > 0) {
      parts.push(`des forces absolues sur ${forceItems.join(' et ')}`);
    }
  }

  // Faiblesses absolues
  if (absoluteWeaknesses.length > 0) {
    const indexWeaknesses = absoluteWeaknesses
      .filter((sw) => sw.target === 'index')
      .map((sw) => `${sw.key} (${sw.value})`);
    const subtestWeaknesses = absoluteWeaknesses
      .filter((sw) => sw.target === 'subtest')
      .map((sw) => `${sw.key} (${sw.value})`);

    const weaknessItems: string[] = [];
    if (indexWeaknesses.length > 0) {
      weaknessItems.push(`indices ${indexWeaknesses.join(', ')}`);
    }
    if (subtestWeaknesses.length > 0) {
      weaknessItems.push(`sous-tests ${subtestWeaknesses.join(', ')}`);
    }
    if (weaknessItems.length > 0) {
      parts.push(`des faiblesses absolues sur ${weaknessItems.join(' et ')}`);
    }
  }

  // Relatives
  if (relativeForces.length > 0 || relativeWeaknesses.length > 0) {
    const relItems: string[] = [];
    if (relativeForces.length > 0) {
      const indexForces = relativeForces
        .filter((sw) => sw.target === 'index')
        .map((sw) => `${sw.key} (Δ+${sw.delta})`);
      const subtestForces = relativeForces
        .filter((sw) => sw.target === 'subtest')
        .map((sw) => `${sw.key} (Δ+${sw.delta})`);

      if (indexForces.length > 0 || subtestForces.length > 0) {
        relItems.push(`forces relatives : ${[...indexForces, ...subtestForces].join(', ')}`);
      }
    }
    if (relativeWeaknesses.length > 0) {
      const indexWeaknesses = relativeWeaknesses
        .filter((sw) => sw.target === 'index')
        .map((sw) => `${sw.key} (Δ${sw.delta})`);
      const subtestWeaknesses = relativeWeaknesses
        .filter((sw) => sw.target === 'subtest')
        .map((sw) => `${sw.key} (Δ${sw.delta})`);

      if (indexWeaknesses.length > 0 || subtestWeaknesses.length > 0) {
        relItems.push(`faiblesses relatives : ${[...indexWeaknesses, ...subtestWeaknesses].join(', ')}`);
      }
    }
    if (relItems.length > 0) {
      parts.push(`au plan relatif, se dégagent ${relItems.join(' et ')}`);
    }
  }

  // Relatives marquées
  if (markedForces.length > 0 || markedWeaknesses.length > 0) {
    const markedItems: string[] = [];
    if (markedForces.length > 0) {
      markedItems.push(
        `écarts marqués en faveur de ${markedForces.map((sw) => sw.key).join(', ')}`
      );
    }
    if (markedWeaknesses.length > 0) {
      markedItems.push(
        `écarts marqués défavorables à ${markedWeaknesses.map((sw) => sw.key).join(', ')}`
      );
    }
    if (markedItems.length > 0) {
      parts.push(`avec des ${markedItems.join(' et ')}`);
    }
  }

  if (parts.length === 0) {
    return 'Aucune force ou faiblesse significative n\'a été identifiée.';
  }

  return `On observe ${parts.join(', ')}.`;
}

/**
 * Construit le bloc homogénéité & QIT
 */
function buildHomogeneiteQIT(
  profile: WaisProfile,
  homogeneity: ReturnType<typeof assessHomogeneity>,
  qitInterpretation: ReturnType<typeof assessQIT>
): string {
  const parts: string[] = [];

  // Homogénéité
  parts.push(
    `Le profil est ${homogeneity.isHomogeneous ? 'homogène' : 'hétérogène'} (${homogeneity.details.toLowerCase()})`
  );

  // QIT interprétable
  if (qitInterpretation.interpretable) {
    parts.push(`dans ce contexte, le QIT est interprétable comme estimation de l'efficience globale`);
  } else {
    parts.push(
      `dans ce contexte, le QIT n'est pas interprétable comme estimation unitaire de l'efficience globale${qitInterpretation.recommendGAI ? ` ; ${qitInterpretation.details.split(' ; ').slice(1).join(' ; ')}` : ''}`
    );
  }

  return parts.join('. ') + '.';
}

