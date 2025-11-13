/**
 * Utilitaires pour la conversion et le mapping des données WAIS
 */

import type { WaisProfile, WaisIndices, WaisSubtest } from './types';

/**
 * Interface WAISData - format de données existant dans l'application
 */
export interface WAISData {
  // QIT
  qit_score: number;
  qit_analyse: string;
  
  // ICV
  icv_score: number;
  icv_analyse: string;
  icv_similitudes_ns: number;
  icv_similitudes_obs: string;
  icv_vocabulaire_ns: number;
  icv_vocabulaire_obs: string;
  icv_information_ns: number;
  icv_information_obs: string;
  icv_comprehension_enabled: boolean;
  icv_comprehension_ns: number;
  icv_comprehension_obs: string;
  
  // IRP
  irp_score: number;
  irp_analyse: string;
  irp_cubes_ns: number;
  irp_cubes_obs: string;
  irp_matrices_ns: number;
  irp_matrices_obs: string;
  irp_puzzles_ns: number;
  irp_puzzles_obs: string;
  irp_complements_enabled: boolean;
  irp_complements_ns: number;
  irp_complements_obs: string;
  balances_enabled: boolean;
  balances_ns: number;
  balances_obs: string;
  
  // IMT
  imt_score: number;
  imt_analyse: string;
  imt_chiffres_ns: number;
  imt_chiffres_direct: number;
  imt_chiffres_inverse: number;
  imt_chiffres_croissant: number;
  imt_chiffres_obs: string;
  imt_arithmetique_ns: number;
  imt_arithmetique_obs: string;
  imt_sequence_lettres_chiffres_enabled: boolean;
  imt_sequence_lettres_chiffres_ns: number;
  imt_sequence_lettres_chiffres_obs: string;
  
  // IVT
  ivt_score: number;
  ivt_analyse: string;
  ivt_code_ns: number;
  ivt_code_obs: string;
  ivt_symbole_ns: number;
  ivt_symbole_obs: string;
  ivt_barrage_enabled: boolean;
  ivt_barrage_ns: number;
  ivt_barrage_obs: string;
  
  // Indice complémentaire
  ivs_score: number;
  ivs_analyse: string;
  
  // Conclusion
  conclusion: string;
}

/**
 * Convertit les données WAIS du format existant vers le profil standardisé
 */
export function convertWAISDataToProfile(
  waisData: WAISData,
  passationValide: boolean = true
): WaisProfile {
  const indices: WaisIndices = {
    ICV: waisData.icv_score > 0 ? waisData.icv_score : null,
    IRP: waisData.irp_score > 0 ? waisData.irp_score : null,
    IMT: waisData.imt_score > 0 ? waisData.imt_score : null,
    IVT: waisData.ivt_score > 0 ? waisData.ivt_score : null,
    IVS: waisData.ivs_score > 0 ? waisData.ivs_score : null,
    QIT: waisData.qit_score > 0 ? waisData.qit_score : null,
  };

  const subtests: WaisSubtest[] = [];

  // ICV
  if (waisData.icv_similitudes_ns > 0) {
    subtests.push({
      key: 'Similitudes',
      score: waisData.icv_similitudes_ns,
      index: 'ICV',
    });
  }
  if (waisData.icv_vocabulaire_ns > 0) {
    subtests.push({
      key: 'Vocabulaire',
      score: waisData.icv_vocabulaire_ns,
      index: 'ICV',
    });
  }
  if (waisData.icv_information_ns > 0) {
    subtests.push({
      key: 'Information',
      score: waisData.icv_information_ns,
      index: 'ICV',
    });
  }
  if (waisData.icv_comprehension_enabled && waisData.icv_comprehension_ns > 0) {
    subtests.push({
      key: 'Compréhension',
      score: waisData.icv_comprehension_ns,
      index: 'ICV',
    });
  }

  // IRP
  if (waisData.irp_cubes_ns > 0) {
    subtests.push({
      key: 'Cubes',
      score: waisData.irp_cubes_ns,
      index: 'IRP',
    });
  }
  if (waisData.irp_matrices_ns > 0) {
    subtests.push({
      key: 'Matrices',
      score: waisData.irp_matrices_ns,
      index: 'IRP',
    });
  }
  if (waisData.irp_puzzles_ns > 0) {
    subtests.push({
      key: 'Puzzles visuels',
      score: waisData.irp_puzzles_ns,
      index: 'IRP',
    });
  }
  if (waisData.irp_complements_enabled && waisData.irp_complements_ns > 0) {
    subtests.push({
      key: 'Complément d’images',
      score: waisData.irp_complements_ns,
      index: 'IRP',
    });
  }
  if (waisData.balances_enabled && waisData.balances_ns > 0) {
    subtests.push({
      key: 'Balances',
      score: waisData.balances_ns,
      index: 'IRP',
    });
  }

  // IMT
  if (waisData.imt_chiffres_ns > 0) {
    subtests.push({
      key: 'Mémoire des chiffres',
      score: waisData.imt_chiffres_ns,
      index: 'IMT',
    });
  }
  if (waisData.imt_arithmetique_ns > 0) {
    subtests.push({
      key: 'Arithmétique',
      score: waisData.imt_arithmetique_ns,
      index: 'IMT',
    });
  }
  if (waisData.imt_sequence_lettres_chiffres_enabled && waisData.imt_sequence_lettres_chiffres_ns > 0) {
    subtests.push({
      key: 'Séquence Lettres-Chiffres',
      score: waisData.imt_sequence_lettres_chiffres_ns,
      index: 'IMT',
    });
  }

  // IVT
  if (waisData.ivt_code_ns > 0) {
    subtests.push({
      key: 'Code',
      score: waisData.ivt_code_ns,
      index: 'IVT',
    });
  }
  if (waisData.ivt_symbole_ns > 0) {
    subtests.push({
      key: 'Symboles',
      score: waisData.ivt_symbole_ns,
      index: 'IVT',
    });
  }
  if (waisData.ivt_barrage_enabled && waisData.ivt_barrage_ns > 0) {
    subtests.push({
      key: 'Barrage',
      score: waisData.ivt_barrage_ns,
      index: 'IVT',
    });
  }

  return {
    indices,
    subtests,
    passationValide,
  };
}

