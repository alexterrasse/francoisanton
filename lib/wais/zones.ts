/**
 * Fonctions de qualification des zones usuelles WISC-V (France)
 * 
 * Seuils :
 * - Indices/QIT : M=100, ET=15
 * - Sous-tests : M=10, ET=3
 */

import type { ZoneLabel } from './types';

/**
 * Qualification de zone pour indices primaires et QIT (M=100, ET=15)
 */
export function zoneForIndexOrQIT(score: number): ZoneLabel {
  if (score >= 130) return 'Très supérieur';
  if (score >= 120) return 'Supérieur';
  if (score >= 110) return 'Moyen supérieur';
  if (score >= 90) return 'Moyen';
  if (score >= 80) return 'Moyen inférieur';
  if (score >= 70) return 'Limite';
  return 'Très inférieur';
}

/**
 * Qualification de zone pour sous-tests (M=10, ET=3)
 */
export function zoneForSubtest(score: number): ZoneLabel {
  if (score >= 16) return 'Très supérieur';
  if (score >= 13) return 'Supérieur';
  if (score >= 8) return 'Moyen';
  if (score >= 5) return 'Inférieur'; // Zone spécifique aux sous-tests
  return 'Très inférieur';
}

/**
 * Vérifie si un score d'indice/QIT est dans une zone donnée
 */
export function isIndexInZone(score: number, zone: ZoneLabel): boolean {
  return zoneForIndexOrQIT(score) === zone;
}

/**
 * Vérifie si un score de sous-test est dans une zone donnée
 */
export function isSubtestInZone(score: number, zone: ZoneLabel): boolean {
  return zoneForSubtest(score) === zone;
}

