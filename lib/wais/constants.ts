/**
 * Constantes pour l'analyse WAIS-IV
 */

// Seuils pour forces/faiblesses absolues
export const ABSOLUTE_STRONG_INDEX = 115;
export const ABSOLUTE_VERY_STRONG_INDEX = 130;
export const ABSOLUTE_WEAK_INDEX = 85;
export const ABSOLUTE_VERY_WEAK_INDEX = 70;

export const ABSOLUTE_STRONG_SUBTEST = 13;
export const ABSOLUTE_VERY_STRONG_SUBTEST = 16;
export const ABSOLUTE_WEAK_SUBTEST = 7;
export const ABSOLUTE_VERY_WEAK_SUBTEST = 4;

// Seuils pour forces/faiblesses relatives
export const RELATIVE_THRESHOLD_SUBTEST = 3; // écart ≥ 3 pour sous-test
export const RELATIVE_THRESHOLD_INDEX = 10; // écart ≥ 10 pour indice
export const RELATIVE_MARKED_THRESHOLD = 15; // écart ≥ 15 pour "relatif marqué"

// Seuils pour homogénéité
export const HETEROGENEITY_MAX_MIN_DIFF = 23; // max - min ≥ 23 → hétérogène
export const HETEROGENEITY_PAIRWISE_THRESHOLD = 15; // paires avec écart ≥ 15

