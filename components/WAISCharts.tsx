"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface WAISDataForCharts {
  icv_score: number;
  icv_similitudes_ns: number;
  icv_vocabulaire_ns: number;
  icv_information_ns: number;
  icv_comprehension_enabled: boolean;
  icv_comprehension_ns: number;

  irp_score: number;
  irp_cubes_ns: number;
  irp_matrices_ns: number;
  irp_puzzles_ns: number;
  irp_complements_enabled: boolean;
  irp_complements_ns: number;
  balances_enabled: boolean;
  balances_ns: number;

  imt_score: number;
  imt_chiffres_ns: number;
  imt_arithmetique_ns: number;
  imt_sequence_lettres_chiffres_enabled: boolean;
  imt_sequence_lettres_chiffres_ns: number;

  ivt_score: number;
  ivt_code_ns: number;
  ivt_symbole_ns: number;
  ivt_barrage_enabled: boolean;
  ivt_barrage_ns: number;

  ivs_score: number;
}

interface WAISChartsProps {
  waisData: WAISDataForCharts;
}

export default function WAISCharts({ waisData }: WAISChartsProps) {
  const indicesData = [
    {
      indice: 'Compréhension Verbale',
      score: waisData.icv_score,
      couleur: '#3B82F6',
    },
    {
      indice: 'Raisonnement Perceptif',
      score: waisData.irp_score,
      couleur: '#10B981',
    },
    {
      indice: 'Mémoire de Travail',
      score: waisData.imt_score,
      couleur: '#F59E0B',
    },
    {
      indice: 'Vitesse de Traitement',
      score: waisData.ivt_score,
      couleur: '#EF4444',
    },
    ...(waisData.ivs_score > 0
      ? [
          {
            indice: 'Indice Visuo-Spatial',
            score: waisData.ivs_score,
            couleur: '#8B5CF6',
          },
        ]
      : []),
  ];

  const subtestsData = [
    { subtest: 'Similitudes', score: waisData.icv_similitudes_ns, indice: 'ICV', couleur: '#3B82F6', type: 'principal' },
    { subtest: 'Vocabulaire', score: waisData.icv_vocabulaire_ns, indice: 'ICV', couleur: '#3B82F6', type: 'principal' },
    { subtest: 'Information', score: waisData.icv_information_ns, indice: 'ICV', couleur: '#3B82F6', type: 'principal' },
    ...(waisData.icv_comprehension_enabled
      ? [{ subtest: 'Compréhension', score: waisData.icv_comprehension_ns, indice: 'ICV', couleur: '#3B82F6', type: 'complementaire' }]
      : []),

    { subtest: 'Cubes', score: waisData.irp_cubes_ns, indice: 'IRP', couleur: '#10B981', type: 'principal' },
    { subtest: 'Matrices', score: waisData.irp_matrices_ns, indice: 'IRP', couleur: '#10B981', type: 'principal' },
    { subtest: 'Puzzles visuels', score: waisData.irp_puzzles_ns, indice: 'IRP', couleur: '#10B981', type: 'principal' },
    ...(waisData.irp_complements_enabled
      ? [{ subtest: 'Complément d’images', score: waisData.irp_complements_ns, indice: 'IRP', couleur: '#10B981', type: 'complementaire' }]
      : []),
    ...(waisData.balances_enabled
      ? [{ subtest: 'Balances', score: waisData.balances_ns, indice: 'IRP', couleur: '#10B981', type: 'complementaire' }]
      : []),

    { subtest: 'Mémoire des chiffres', score: waisData.imt_chiffres_ns, indice: 'IMT', couleur: '#F59E0B', type: 'principal' },
    { subtest: 'Arithmétique', score: waisData.imt_arithmetique_ns, indice: 'IMT', couleur: '#F59E0B', type: 'principal' },
    ...(waisData.imt_sequence_lettres_chiffres_enabled
      ? [{ subtest: 'Séquence Lettres-Chiffres', score: waisData.imt_sequence_lettres_chiffres_ns, indice: 'IMT', couleur: '#F59E0B', type: 'complementaire' }]
      : []),

    { subtest: 'Code', score: waisData.ivt_code_ns, indice: 'IVT', couleur: '#EF4444', type: 'principal' },
    { subtest: 'Symboles', score: waisData.ivt_symbole_ns, indice: 'IVT', couleur: '#EF4444', type: 'principal' },
    ...(waisData.ivt_barrage_enabled
      ? [{ subtest: 'Barrage', score: waisData.ivt_barrage_ns, indice: 'IVT', couleur: '#EF4444', type: 'complementaire' }]
      : []),
  ].filter((item) => item.score > 0);

  const performanceZonesIndices = [
    { value: 130, label: 'Très supérieur', color: '#8B5CF6' },
    { value: 115, label: 'Supérieur', color: '#06B6D4' },
    { value: 100, label: 'Moyenne', color: '#10B981' },
    { value: 85, label: 'Moyenne faible', color: '#F59E0B' },
    { value: 70, label: 'Très faible', color: '#EF4444' },
  ];

  const performanceZonesSubtests = [
    { value: 16, label: 'Très supérieur', color: '#8B5CF6' },
    { value: 13, label: 'Supérieur', color: '#06B6D4' },
    { value: 10, label: 'Moyenne', color: '#10B981' },
    { value: 7, label: 'Moyenne faible', color: '#F59E0B' },
    { value: 4, label: 'Très faible', color: '#EF4444' },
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
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Profil des notes composites aux indices</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={indicesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="indice" stroke="#6B7280" fontSize={12} fontWeight={500} />
              <YAxis stroke="#6B7280" fontSize={12} domain={[40, 160]} ticks={[40, 70, 85, 100, 115, 130, 160]} />
              <Tooltip content={<CustomTooltip />} />
              {performanceZonesIndices.map((zone, index) => (
                <ReferenceLine key={index} y={zone.value} stroke={zone.color} strokeDasharray="5 5" label={{ value: zone.label, position: 'top' }} />
              ))}
              <Line type="monotone" dataKey="score" stroke="#000000" strokeWidth={3} dot={<CustomDot />} activeDot={{ r: 8, stroke: '#000000', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-sm text-gray-600 text-center mt-4">Scores des indices principaux (échelle 40-160)</p>
      </div>

      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Profil des notes standard aux subtests</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={subtestsData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="subtest" stroke="#6B7280" fontSize={10} angle={-45} textAnchor="end" height={80} />
              <YAxis stroke="#6B7280" fontSize={12} domain={[1, 19]} ticks={[1, 4, 6, 10, 14, 16, 19]} />
              <Tooltip content={<CustomTooltip />} />
              {performanceZonesSubtests.map((zone, index) => (
                <ReferenceLine key={index} y={zone.value} stroke={zone.color} strokeDasharray="5 5" label={{ value: zone.label, position: 'top' }} />
              ))}
              <Line type="monotone" dataKey="score" stroke="#000000" strokeWidth={3} dot={<CustomDot />} activeDot={{ r: 8, stroke: '#000000', strokeWidth: 2 }} />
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
