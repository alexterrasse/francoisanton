/**
 * Utilitaires pour la conversion et le mapping des données WISC
 */

import type { WiscProfile, WiscIndices, WiscSubtest } from './types';

/**
 * Interface WISCData - format de données existant dans l'application
 */
export interface WISCData {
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
  
  // ICV - Subtests complémentaires
  icv_comprehension_enabled: boolean;
  icv_comprehension_ns: number;
  icv_comprehension_obs: string;
  icv_information_enabled: boolean;
  icv_information_ns: number;
  icv_information_obs: string;
  
  // IVS
  ivs_score: number;
  ivs_analyse: string;
  ivs_cubes_ns: number;
  ivs_cubes_obs: string;
  ivs_puzzles_ns: number;
  ivs_puzzles_obs: string;
  
  // IRF
  irf_score: number;
  irf_analyse: string;
  irf_matrices_ns: number;
  irf_matrices_obs: string;
  irf_balances_ns: number;
  irf_balances_obs: string;
  
  // IRF - Subtests complémentaires
  irf_arithmetique_enabled: boolean;
  irf_arithmetique_ns: number;
  irf_arithmetique_obs: string;
  
  // IMT
  imt_score: number;
  imt_analyse: string;
  imt_chiffres_ns: number;
  imt_chiffres_direct: number;
  imt_chiffres_inverse: number;
  imt_chiffres_croissant: number;
  imt_chiffres_obs: string;
  imt_images_ns: number;
  imt_images_obs: string;
  
  // IMT - Subtests complémentaires
  imt_lettres_chiffres_enabled: boolean;
  imt_lettres_chiffres_ns: number;
  imt_lettres_chiffres_obs: string;
  
  // IVT
  ivt_score: number;
  ivt_analyse: string;
  ivt_code_ns: number;
  ivt_code_obs: string;
  ivt_symbole_ns: number;
  ivt_symbole_obs: string;
  
  // IVT - Subtests complémentaires
  ivt_barrages_enabled: boolean;
  ivt_barrages_ns: number;
  ivt_barrages_obs: string;
  
  // Conclusion
  conclusion: string;
}

/**
 * Convertit les données WISC du format existant (ICV, IVS, IRF, IMT, IVT)
 * vers le format standardisé (ICV, IRF, IMT, IVT)
 */
export function convertWISCDataToProfile(
  wiscData: WISCData,
  passationValide: boolean = true
): WiscProfile {
  const indices: WiscIndices = {
    ICV: wiscData.icv_score > 0 ? wiscData.icv_score : null,
    IRF: wiscData.irf_score > 0 ? wiscData.irf_score : null,
    IMT: wiscData.imt_score > 0 ? wiscData.imt_score : null,
    IVT: wiscData.ivt_score > 0 ? wiscData.ivt_score : null,
    QIT: wiscData.qit_score > 0 ? wiscData.qit_score : null,
  };

  const subtests: WiscSubtest[] = [];

  // ICV
  if (wiscData.icv_similitudes_ns > 0) {
    subtests.push({
      key: 'Similitudes',
      score: wiscData.icv_similitudes_ns,
      index: 'ICV',
    });
  }
  if (wiscData.icv_vocabulaire_ns > 0) {
    subtests.push({
      key: 'Vocabulaire',
      score: wiscData.icv_vocabulaire_ns,
      index: 'ICV',
    });
  }
  if (wiscData.icv_comprehension_enabled && wiscData.icv_comprehension_ns > 0) {
    subtests.push({
      key: 'Compréhension',
      score: wiscData.icv_comprehension_ns,
      index: 'ICV',
    });
  }
  if (wiscData.icv_information_enabled && wiscData.icv_information_ns > 0) {
    subtests.push({
      key: 'Information',
      score: wiscData.icv_information_ns,
      index: 'ICV',
    });
  }

  // IRF
  if (wiscData.irf_matrices_ns > 0) {
    subtests.push({
      key: 'Matrices',
      score: wiscData.irf_matrices_ns,
      index: 'IRF',
    });
  }
  if (wiscData.irf_balances_ns > 0) {
    subtests.push({
      key: 'Balances',
      score: wiscData.irf_balances_ns,
      index: 'IRF',
    });
  }
  if (wiscData.irf_arithmetique_enabled && wiscData.irf_arithmetique_ns > 0) {
    subtests.push({
      key: 'Arithmétique',
      score: wiscData.irf_arithmetique_ns,
      index: 'IRF',
    });
  }

  // IMT
  if (wiscData.imt_chiffres_ns > 0) {
    subtests.push({
      key: 'Mémoire des chiffres',
      score: wiscData.imt_chiffres_ns,
      index: 'IMT',
    });
  }
  if (wiscData.imt_images_ns > 0) {
    subtests.push({
      key: 'Mémoire des images',
      score: wiscData.imt_images_ns,
      index: 'IMT',
    });
  }
  if (wiscData.imt_lettres_chiffres_enabled && wiscData.imt_lettres_chiffres_ns > 0) {
    subtests.push({
      key: 'Séquence Lettres-Chiffres',
      score: wiscData.imt_lettres_chiffres_ns,
      index: 'IMT',
    });
  }

  // IVT
  if (wiscData.ivt_code_ns > 0) {
    subtests.push({
      key: 'Code',
      score: wiscData.ivt_code_ns,
      index: 'IVT',
    });
  }
  if (wiscData.ivt_symbole_ns > 0) {
    subtests.push({
      key: 'Symboles',
      score: wiscData.ivt_symbole_ns,
      index: 'IVT',
    });
  }
  if (wiscData.ivt_barrages_enabled && wiscData.ivt_barrages_ns > 0) {
    subtests.push({
      key: 'Barrage',
      score: wiscData.ivt_barrages_ns,
      index: 'IVT',
    });
  }

  return {
    indices,
    subtests,
    passationValide,
  };
}

