"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface WISCData {
  // ICV
  icv_score: number;
  icv_similitudes_ns: number;
  icv_vocabulaire_ns: number;
  icv_comprehension_enabled: boolean;
  icv_comprehension_ns: number;
  icv_information_enabled: boolean;
  icv_information_ns: number;
  
  // IVS
  ivs_score: number;
  ivs_cubes_ns: number;
  ivs_puzzles_ns: number;
  
  // IRF
  irf_score: number;
  irf_matrices_ns: number;
  irf_balances_ns: number;
  irf_arithmetique_enabled: boolean;
  irf_arithmetique_ns: number;
  
  // IMT
  imt_score: number;
  imt_chiffres_ns: number;
  imt_images_ns: number;
  imt_lettres_chiffres_enabled: boolean;
  imt_lettres_chiffres_ns: number;
  
  // IVT
  ivt_score: number;
  ivt_code_ns: number;
  ivt_symbole_ns: number;
  ivt_barrages_enabled: boolean;
  ivt_barrages_ns: number;
}

interface WISCChartsProps {
  wiscData: WISCData;
}

export default function WISCCharts({ wiscData }: WISCChartsProps) {
  // Calculer la moyenne des indices à partir des subtests
  const calculateIndexAverage = (subtests: number[]) => {
    const validSubtests = subtests.filter(score => score > 0);
    if (validSubtests.length === 0) return 0;
    return Math.round(validSubtests.reduce((sum, score) => sum + score, 0) / validSubtests.length);
  };

  // Données pour le graphique 1 - Profil des indices principaux
  const indicesData = [
    {
      indice: 'ICV',
      score: calculateIndexAverage([
        wiscData.icv_similitudes_ns,
        wiscData.icv_vocabulaire_ns,
        ...(wiscData.icv_comprehension_enabled ? [wiscData.icv_comprehension_ns] : []),
        ...(wiscData.icv_information_enabled ? [wiscData.icv_information_ns] : [])
      ]),
      couleur: '#3B82F6' // Bleu
    },
    {
      indice: 'IVS',
      score: calculateIndexAverage([
        wiscData.ivs_cubes_ns,
        wiscData.ivs_puzzles_ns
      ]),
      couleur: '#10B981' // Vert
    },
    {
      indice: 'IRF',
      score: calculateIndexAverage([
        wiscData.irf_matrices_ns,
        wiscData.irf_balances_ns,
        ...(wiscData.irf_arithmetique_enabled ? [wiscData.irf_arithmetique_ns] : [])
      ]),
      couleur: '#8B5CF6' // Violet
    },
    {
      indice: 'IMT',
      score: calculateIndexAverage([
        wiscData.imt_chiffres_ns,
        wiscData.imt_images_ns,
        ...(wiscData.imt_lettres_chiffres_enabled ? [wiscData.imt_lettres_chiffres_ns] : [])
      ]),
      couleur: '#F59E0B' // Orange
    },
    {
      indice: 'IVT',
      score: calculateIndexAverage([
        wiscData.ivt_code_ns,
        wiscData.ivt_symbole_ns,
        ...(wiscData.ivt_barrages_enabled ? [wiscData.ivt_barrages_ns] : [])
      ]),
      couleur: '#EF4444' // Rouge
    }
  ];

  // Données pour le graphique 2 - Subtests par indice
  const subtestsData = [
    // ICV
    { subtest: 'Similitudes', score: wiscData.icv_similitudes_ns, indice: 'ICV', couleur: '#3B82F6', type: 'principal' },
    { subtest: 'Vocabulaire', score: wiscData.icv_vocabulaire_ns, indice: 'ICV', couleur: '#3B82F6', type: 'principal' },
    ...(wiscData.icv_comprehension_enabled ? [{ subtest: 'Compréhension', score: wiscData.icv_comprehension_ns, indice: 'ICV', couleur: '#3B82F6', type: 'complementaire' }] : []),
    ...(wiscData.icv_information_enabled ? [{ subtest: 'Information', score: wiscData.icv_information_ns, indice: 'ICV', couleur: '#3B82F6', type: 'complementaire' }] : []),
    
    // IVS
    { subtest: 'Cubes', score: wiscData.ivs_cubes_ns, indice: 'IVS', couleur: '#10B981', type: 'principal' },
    { subtest: 'Puzzles', score: wiscData.ivs_puzzles_ns, indice: 'IVS', couleur: '#10B981', type: 'principal' },
    
    // IRF
    { subtest: 'Matrices', score: wiscData.irf_matrices_ns, indice: 'IRF', couleur: '#8B5CF6', type: 'principal' },
    { subtest: 'Balances', score: wiscData.irf_balances_ns, indice: 'IRF', couleur: '#8B5CF6', type: 'principal' },
    ...(wiscData.irf_arithmetique_enabled ? [{ subtest: 'Arithmétique', score: wiscData.irf_arithmetique_ns, indice: 'IRF', couleur: '#8B5CF6', type: 'complementaire' }] : []),
    
    // IMT
    { subtest: 'Chiffres', score: wiscData.imt_chiffres_ns, indice: 'IMT', couleur: '#F59E0B', type: 'principal' },
    { subtest: 'Images', score: wiscData.imt_images_ns, indice: 'IMT', couleur: '#F59E0B', type: 'principal' },
    ...(wiscData.imt_lettres_chiffres_enabled ? [{ subtest: 'Lettres-Chiffres', score: wiscData.imt_lettres_chiffres_ns, indice: 'IMT', couleur: '#F59E0B', type: 'complementaire' }] : []),
    
    // IVT
    { subtest: 'Code', score: wiscData.ivt_code_ns, indice: 'IVT', couleur: '#EF4444', type: 'principal' },
    { subtest: 'Symboles', score: wiscData.ivt_symbole_ns, indice: 'IVT', couleur: '#EF4444', type: 'principal' },
    ...(wiscData.ivt_barrages_enabled ? [{ subtest: 'Barrages', score: wiscData.ivt_barrages_ns, indice: 'IVT', couleur: '#EF4444', type: 'complementaire' }] : [])
  ].filter(item => item.score > 0); // Filtrer les subtests non renseignés

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{label}</p>
          <p className="text-sm text-gray-600">
            Score: <span className="font-medium">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomBar = (props: any) => {
    const { payload, fill } = props;
    const isComplementaire = payload?.type === 'complementaire';
    const couleur = payload?.couleur || fill;
    
    return (
      <rect
        {...props}
        fill={isComplementaire ? couleur + '40' : couleur} // Opacité réduite pour les complémentaires
        stroke={isComplementaire ? couleur : 'none'}
        strokeDasharray={isComplementaire ? '4 4' : 'none'} // Pointillés pour les complémentaires
        strokeWidth={isComplementaire ? 2 : 0}
      />
    );
  };

  return (
    <div className="space-y-8">
      {/* Graphique 1 - Profil des indices principaux */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Profil des indices principaux
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={indicesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="indice" 
                stroke="#6B7280"
                fontSize={14}
                fontWeight={500}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                domain={[1, 19]}
                ticks={[1, 5, 10, 15, 19]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="score" 
                radius={[4, 4, 0, 0]}
                fill="#8884d8"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-sm text-gray-600 text-center mt-4">
          Moyenne calculée à partir des subtests renseignés (échelle 1-19)
        </p>
      </div>

      {/* Graphique 2 - Subtests par indice */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Détail des subtests par indice
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subtestsData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="subtest" 
                stroke="#6B7280"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                domain={[1, 19]}
                ticks={[1, 5, 10, 15, 19]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="score" 
                shape={<CustomBar />}
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center items-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-400 rounded"></div>
            <span className="text-sm text-gray-600">Subtests principaux</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-400 border-dashed rounded"></div>
            <span className="text-sm text-gray-600">Subtests complémentaires</span>
          </div>
        </div>
      </div>
    </div>
  );
}
