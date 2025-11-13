/**
 * Types pour l'analyse automatique WISC-V
 */

export type WiscIndexKey = 'ICV' | 'IRF' | 'IMT' | 'IVT' | 'QIT';

export interface WiscIndices {
  ICV: number | null;
  IRF: number | null;
  IMT: number | null;
  IVT: number | null;
  QIT?: number | null;
}

export interface WiscSubtest {
  key: string; // ex: 'Similitudes', 'Vocabulaire', etc.
  score: number; // note standard 1–19
  index: WiscIndexKey; // indice auquel appartient ce sous-test
}

export interface WiscProfile {
  indices: WiscIndices;
  subtests: WiscSubtest[];
  passationValide: boolean; // saisi par l'évaluateur
}

export type ZoneLabel =
  | 'Très supérieur'
  | 'Supérieur'
  | 'Moyen supérieur'
  | 'Moyen'
  | 'Moyen inférieur'
  | 'Inférieur' // Pour les sous-tests uniquement
  | 'Limite'
  | 'Très inférieur';

export interface StrengthWeakness {
  target: 'index' | 'subtest';
  key: string; // 'ICV', 'IRF', etc. ou nom du sous-test
  kind: 'absolu' | 'relatif' | 'relatif marqué';
  polarity: 'fort' | 'faible';
  value: number; // score
  delta?: number; // écart vs moyenne perso (si relatif)
  zone?: ZoneLabel; // zones usuelles
}

export interface HomogeneityResult {
  isHomogeneous: boolean;
  maxMinDiff: number;
  pairwise15OrMore: number; // nb de paires ≥15
  details: string; // description textuelle
}

export interface QITInterpretation {
  interpretable: boolean;
  reason: 'homogène' | 'hétérogène' | 'passation_invalide';
  recommendGAI: boolean;
  details: string; // explication textuelle
}

export interface ReportBlocks {
  resumeGlobal: string; // 3–5 lignes
  forcesFaiblesses: string; // listes courtes intégrées en phrase
  homogeneiteQIT: string; // décision QIT + éventuelle reco GAI
}

