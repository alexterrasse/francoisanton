/**
 * Tests pour l'analyse automatique WISC-V
 */

import { describe, it, expect } from 'vitest';
import {
  zoneForIndexOrQIT,
  zoneForSubtest,
} from './zones';
import {
  qualifyStrengthsWeaknesses,
  assessHomogeneity,
  assessQIT,
  computeMeanIndex,
  computeMeanSubtest,
} from './analysis';
import type { WiscProfile, WiscIndices } from './types';

describe('Zones', () => {
  describe('zoneForIndexOrQIT', () => {
    it('devrait retourner "Très supérieur" pour 130', () => {
      expect(zoneForIndexOrQIT(130)).toBe('Très supérieur');
    });

    it('devrait retourner "Moyen inférieur" pour 85', () => {
      expect(zoneForIndexOrQIT(85)).toBe('Moyen inférieur');
    });

    it('devrait retourner "Supérieur" pour 125', () => {
      expect(zoneForIndexOrQIT(125)).toBe('Supérieur');
    });

    it('devrait retourner "Moyen" pour 100', () => {
      expect(zoneForIndexOrQIT(100)).toBe('Moyen');
    });

    it('devrait retourner "Très inférieur" pour 65', () => {
      expect(zoneForIndexOrQIT(65)).toBe('Très inférieur');
    });
  });

  describe('zoneForSubtest', () => {
    it('devrait retourner "Très supérieur" pour 16', () => {
      expect(zoneForSubtest(16)).toBe('Très supérieur');
    });

    it('devrait retourner "Inférieur" pour 7', () => {
      expect(zoneForSubtest(7)).toBe('Inférieur');
    });

    it('devrait retourner "Inférieur" pour 5', () => {
      expect(zoneForSubtest(5)).toBe('Inférieur');
    });

    it('devrait retourner "Supérieur" pour 14', () => {
      expect(zoneForSubtest(14)).toBe('Supérieur');
    });

    it('devrait retourner "Moyen" pour 10', () => {
      expect(zoneForSubtest(10)).toBe('Moyen');
    });

    it('devrait retourner "Très inférieur" pour 4', () => {
      expect(zoneForSubtest(4)).toBe('Très inférieur');
    });
  });
});

describe('Forces/Faiblesses', () => {
  describe('qualifyStrengthsWeaknesses - absolus', () => {
    it('devrait identifier un sous-test fort (≥13)', () => {
      const profile: WiscProfile = {
        indices: { ICV: 100, IRF: 100, IMT: 100, IVT: 100 },
        subtests: [{ key: 'Similitudes', score: 14, index: 'ICV' }],
        passationValide: true,
      };

      const results = qualifyStrengthsWeaknesses(profile);
      const absoluteForces = results.filter(
        (r) => r.kind === 'absolu' && r.polarity === 'fort'
      );

      expect(absoluteForces.length).toBeGreaterThan(0);
      expect(absoluteForces[0].key).toBe('Similitudes');
      expect(absoluteForces[0].value).toBe(14);
    });

    it('devrait identifier un sous-test faible (≤7)', () => {
      const profile: WiscProfile = {
        indices: { ICV: 100, IRF: 100, IMT: 100, IVT: 100 },
        subtests: [{ key: 'Vocabulaire', score: 6, index: 'ICV' }],
        passationValide: true,
      };

      const results = qualifyStrengthsWeaknesses(profile);
      const absoluteWeaknesses = results.filter(
        (r) => r.kind === 'absolu' && r.polarity === 'faible'
      );

      expect(absoluteWeaknesses.length).toBeGreaterThan(0);
      expect(absoluteWeaknesses[0].key).toBe('Vocabulaire');
      expect(absoluteWeaknesses[0].value).toBe(6);
    });

    it('devrait identifier un indice fort (≥115)', () => {
      const profile: WiscProfile = {
        indices: { ICV: 118, IRF: 100, IMT: 100, IVT: 100 },
        subtests: [],
        passationValide: true,
      };

      const results = qualifyStrengthsWeaknesses(profile);
      const absoluteForces = results.filter(
        (r) => r.target === 'index' && r.kind === 'absolu' && r.polarity === 'fort'
      );

      expect(absoluteForces.length).toBeGreaterThan(0);
      expect(absoluteForces.find((r) => r.key === 'ICV')).toBeDefined();
    });

    it('devrait identifier un indice faible (≤85)', () => {
      const profile: WiscProfile = {
        indices: { ICV: 100, IRF: 84, IMT: 100, IVT: 100 },
        subtests: [],
        passationValide: true,
      };

      const results = qualifyStrengthsWeaknesses(profile);
      const absoluteWeaknesses = results.filter(
        (r) => r.target === 'index' && r.kind === 'absolu' && r.polarity === 'faible'
      );

      expect(absoluteWeaknesses.length).toBeGreaterThan(0);
      expect(absoluteWeaknesses.find((r) => r.key === 'IRF')).toBeDefined();
    });
  });

  describe('qualifyStrengthsWeaknesses - relatifs', () => {
    it('devrait identifier un sous-test relatif fort (Δ≥3)', () => {
      const profile: WiscProfile = {
        indices: { ICV: 100, IRF: 100, IMT: 100, IVT: 100 },
        subtests: [
          { key: 'Similitudes', score: 10, index: 'ICV' },
          { key: 'Vocabulaire', score: 13, index: 'ICV' }, // Δ=+3
        ],
        passationValide: true,
      };

      const results = qualifyStrengthsWeaknesses(profile);
      const relativeForces = results.filter(
        (r) => r.kind === 'relatif' && r.polarity === 'fort'
      );

      expect(relativeForces.length).toBeGreaterThan(0);
      const vocabForce = relativeForces.find((r) => r.key === 'Vocabulaire');
      expect(vocabForce).toBeDefined();
      expect(vocabForce?.delta).toBe(3);
    });

    it('devrait identifier un indice relatif faible (Δ≤-10)', () => {
      const profile: WiscProfile = {
        indices: { ICV: 100, IRF: 100, IMT: 86, IVT: 100 }, // IMT Δ=-14
        subtests: [],
        passationValide: true,
      };

      const results = qualifyStrengthsWeaknesses(profile);
      const relativeWeaknesses = results.filter(
        (r) => r.target === 'index' && r.kind === 'relatif marqué' && r.polarity === 'faible'
      );

      expect(relativeWeaknesses.length).toBeGreaterThan(0);
      const imtWeakness = relativeWeaknesses.find((r) => r.key === 'IMT');
      expect(imtWeakness).toBeDefined();
      expect(imtWeakness?.delta).toBeLessThan(0);
    });
  });
});

describe('Homogénéité', () => {
  it('devrait identifier un profil hétérogène (max-min≥23)', () => {
    const indices: WiscIndices = {
      ICV: 120,
      IRF: 110,
      IMT: 100,
      IVT: 90,
    };

    const result = assessHomogeneity(indices);
    expect(result.isHomogeneous).toBe(false);
    expect(result.maxMinDiff).toBe(28);
  });

  it('devrait identifier un profil homogène', () => {
    const indices: WiscIndices = {
      ICV: 112,
      IRF: 105,
      IMT: 100,
      IVT: 98,
    };

    const result = assessHomogeneity(indices);
    expect(result.isHomogeneous).toBe(true);
    expect(result.maxMinDiff).toBe(14);
    expect(result.pairwise15OrMore).toBe(0);
  });
});

describe('QIT interprétable', () => {
  it('devrait être interprétable si profil homogène et passation valide', () => {
    const profile: WiscProfile = {
      indices: { ICV: 110, IRF: 108, IMT: 105, IVT: 102 },
      subtests: [],
      passationValide: true,
    };

    const homogeneity = assessHomogeneity(profile.indices);
    const qitInterpretation = assessQIT(profile, homogeneity);

    expect(qitInterpretation.interpretable).toBe(true);
    expect(qitInterpretation.reason).toBe('homogène');
  });

  it('ne devrait pas être interprétable si profil hétérogène', () => {
    const profile: WiscProfile = {
      indices: { ICV: 120, IRF: 118, IMT: 90, IVT: 88 },
      subtests: [],
      passationValide: true,
    };

    const homogeneity = assessHomogeneity(profile.indices);
    const qitInterpretation = assessQIT(profile, homogeneity);

    expect(qitInterpretation.interpretable).toBe(false);
    expect(qitInterpretation.reason).toBe('hétérogène');
  });

  it('ne devrait pas être interprétable si passation invalide', () => {
    const profile: WiscProfile = {
      indices: { ICV: 110, IRF: 108, IMT: 105, IVT: 102 },
      subtests: [],
      passationValide: false,
    };

    const homogeneity = assessHomogeneity(profile.indices);
    const qitInterpretation = assessQIT(profile, homogeneity);

    expect(qitInterpretation.interpretable).toBe(false);
    expect(qitInterpretation.reason).toBe('passation_invalide');
  });
});

describe('Fonctions utilitaires', () => {
  describe('computeMeanIndex', () => {
    it('devrait calculer la moyenne des indices', () => {
      const indices: WiscIndices = {
        ICV: 100,
        IRF: 98,
        IMT: 96,
        IVT: 94,
      };

      expect(computeMeanIndex(indices)).toBe(97);
    });

    it('devrait ignorer les valeurs null', () => {
      const indices: WiscIndices = {
        ICV: 100,
        IRF: null,
        IMT: 95,
        IVT: 90,
      };

      expect(computeMeanIndex(indices)).toBe(95);
    });
  });

  describe('computeMeanSubtest', () => {
    it('devrait calculer la moyenne des sous-tests', () => {
      const profile: WiscProfile = {
        indices: { ICV: 100, IRF: 100, IMT: 100, IVT: 100 },
        subtests: [
          { key: 'Similitudes', score: 10, index: 'ICV' },
          { key: 'Vocabulaire', score: 12, index: 'ICV' },
          { key: 'Matrices', score: 8, index: 'IRF' },
        ],
        passationValide: true,
      };

      expect(computeMeanSubtest(profile.subtests)).toBe(10);
    });
  });
});

