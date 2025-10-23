"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';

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
  // Données pour le graphique 1 - Profil des indices principaux (scores 0-100)
  const indicesData = [
    {
      indice: 'Compréhension Verbale',
      score: wiscData.icv_score,
      couleur: '#3B82F6' // Bleu
    },
    {
      indice: 'Visuo-Spatial',
      score: wiscData.ivs_score,
      couleur: '#10B981' // Vert
    },
    {
      indice: 'Raisonnement Fluide',
      score: wiscData.irf_score,
      couleur: '#8B5CF6' // Violet
    },
    {
      indice: 'Mémoire de Travail',
      score: wiscData.imt_score,
      couleur: '#F59E0B' // Orange
    },
    {
      indice: 'Vitesse de Traitement',
      score: wiscData.ivt_score,
      couleur: '#EF4444' // Rouge
    }
  ];

  // Données pour le graphique 2 - Subtests par indice (scores 1-19)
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

  // Zones de performance pour les indices (0-100) - Standards WISC-V
  const performanceZonesIndices = [
    { value: 130, label: 'Très supérieur', color: '#8B5CF6' },
    { value: 115, label: 'Supérieur', color: '#06B6D4' },
    { value: 100, label: 'Moyenne', color: '#10B981' },
    { value: 85, label: 'Moyenne faible', color: '#F59E0B' },
    { value: 70, label: 'Très faible', color: '#EF4444' }
  ];

  // Zones de performance pour les subtests (1-19) - Standards WISC-V
  const performanceZonesSubtests = [
    { value: 16, label: 'Très supérieur', color: '#8B5CF6' },
    { value: 13, label: 'Supérieur', color: '#06B6D4' },
    { value: 10, label: 'Moyenne', color: '#10B981' },
    { value: 7, label: 'Moyenne faible', color: '#F59E0B' },
    { value: 4, label: 'Très faible', color: '#EF4444' }
  ];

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

  const CustomDot = (props: any) => {
    const { payload, cx, cy, fill } = props;
    const isComplementaire = payload?.type === 'complementaire';
    const couleur = payload?.couleur || fill;
    
    return (
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill={isComplementaire ? couleur + '40' : couleur}
        stroke={isComplementaire ? couleur : 'none'}
        strokeWidth={isComplementaire ? 2 : 0}
        strokeDasharray={isComplementaire ? '4 4' : 'none'}
      />
    );
  };

  return (
    <div className="space-y-8">
      {/* Graphique 1 - Profil des indices principaux */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Profil des notes composites aux indices
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={indicesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="indice" 
                stroke="#6B7280"
                fontSize={12}
                fontWeight={500}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                domain={[40, 160]}
                ticks={[40, 70, 85, 100, 115, 130, 160]}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Zones de performance */}
              {performanceZonesIndices.map((zone, index) => (
                <ReferenceLine 
                  key={index}
                  y={zone.value} 
                  stroke={zone.color} 
                  strokeDasharray="5 5"
                  label={{ value: zone.label, position: "top" }}
                />
              ))}
              
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="#000000" 
                strokeWidth={3}
                dot={<CustomDot />}
                activeDot={{ r: 8, stroke: '#000000', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-sm text-gray-600 text-center mt-4">
          Scores des indices principaux (échelle 40-160)
        </p>
      </div>

      {/* Graphique 2 - Subtests par indice */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Profil des notes standard aux subtests
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={subtestsData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis 
                dataKey="subtest" 
                stroke="#6B7280"
                fontSize={10}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#6B7280"
                fontSize={12}
                domain={[1, 19]}
                ticks={[1, 4, 6, 10, 14, 16, 19]}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Zones de performance */}
              {performanceZonesSubtests.map((zone, index) => (
                <ReferenceLine 
                  key={index}
                  y={zone.value} 
                  stroke={zone.color} 
                  strokeDasharray="5 5"
                  label={{ value: zone.label, position: "top" }}
                />
              ))}
              
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="#000000" 
                strokeWidth={3}
                dot={<CustomDot />}
                activeDot={{ r: 8, stroke: '#000000', strokeWidth: 2 }}
              />
            </LineChart>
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
