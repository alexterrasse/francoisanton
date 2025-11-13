"use client";

import { useMemo } from 'react';
import { Brain, TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Copy } from 'lucide-react';
import type { WaisProfile } from '@/lib/wais/types';
import { buildWaisReport } from '@/lib/wais/report';
import {
  qualifyStrengthsWeaknesses,
  assessHomogeneity,
  assessQIT,
} from '@/lib/wais/analysis';
import { zoneForIndexOrQIT, zoneForSubtest } from '@/lib/wais/zones';
import { useNotifications } from '@/contexts/NotificationContext';

interface WAISAnalysisProps {
  profile: WaisProfile;
}

const INDEX_LABELS: Record<string, string> = {
  ICV: 'Indice de Compréhension Verbale',
  IRP: 'Indice de Raisonnement Perceptif',
  IMT: 'Indice de Mémoire de Travail',
  IVT: 'Indice de Vitesse de Traitement',
  IVS: 'Indice Visuo-Spatial',
  QIT: 'Quotient Intellectuel Total',
};

const formatIndexLabel = (key: string) =>
  INDEX_LABELS[key] ? `${key} (${INDEX_LABELS[key]})` : key;

export default function WAISAnalysis({ profile }: WAISAnalysisProps) {
  const { showSuccess } = useNotifications();

  const analysis = useMemo(() => {
    const strengthsWeaknesses = qualifyStrengthsWeaknesses(profile);
    const homogeneity = assessHomogeneity(profile.indices);
    const qitInterpretation = assessQIT(profile, homogeneity);
    const report = buildWaisReport(profile);

    return {
      strengthsWeaknesses,
      homogeneity,
      qitInterpretation,
      report,
    };
  }, [profile]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showSuccess('Copié', 'Bloc copié dans le presse-papiers');
  };

  const fullReportText = `${analysis.report.resumeGlobal}\n\n${analysis.report.forcesFaiblesses}\n\n${analysis.report.homogeneiteQIT}`;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <Brain className="h-6 w-6 text-redakia-primary" />
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Analyse automatique</h2>
          <p className="text-sm text-gray-600 mt-1">
            Ces résultats sont automatiquement intégrés dans le bilan généré par l'IA
          </p>
        </div>
      </div>

      {/* Zones des indices */}
      <section>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Zones des indices</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {profile.indices.ICV !== null && (
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3">
              <div className="text-sm font-medium text-gray-600">{formatIndexLabel('ICV')}</div>
              <div className="text-lg font-bold text-gray-800">{profile.indices.ICV}</div>
              <div className="text-xs text-gray-600 italic">
                {zoneForIndexOrQIT(profile.indices.ICV)}
              </div>
            </div>
          )}
          {profile.indices.IRP !== null && (
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3">
              <div className="text-sm font-medium text-gray-600">{formatIndexLabel('IRP')}</div>
              <div className="text-lg font-bold text-gray-800">{profile.indices.IRP}</div>
              <div className="text-xs text-gray-600 italic">
                {zoneForIndexOrQIT(profile.indices.IRP)}
              </div>
            </div>
          )}
          {profile.indices.IVS !== null && profile.indices.IVS !== undefined && (
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-3">
              <div className="text-sm font-medium text-gray-600">{formatIndexLabel('IVS')}</div>
              <div className="text-lg font-bold text-gray-800">{profile.indices.IVS}</div>
              <div className="text-xs text-gray-600 italic">
                {zoneForIndexOrQIT(profile.indices.IVS)}
              </div>
            </div>
          )}
          {profile.indices.IMT !== null && (
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-3">
              <div className="text-sm font-medium text-gray-600">{formatIndexLabel('IMT')}</div>
              <div className="text-lg font-bold text-gray-800">{profile.indices.IMT}</div>
              <div className="text-xs text-gray-600 italic">
                {zoneForIndexOrQIT(profile.indices.IMT)}
              </div>
            </div>
          )}
          {profile.indices.IVT !== null && (
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3">
              <div className="text-sm font-medium text-gray-600">{formatIndexLabel('IVT')}</div>
              <div className="text-lg font-bold text-gray-800">{profile.indices.IVT}</div>
              <div className="text-xs text-gray-600 italic">
                {zoneForIndexOrQIT(profile.indices.IVT)}
              </div>
            </div>
          )}
          {profile.indices.QIT !== null && profile.indices.QIT !== undefined && (
            <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg p-3">
              <div className="text-sm font-medium text-gray-600">{formatIndexLabel('QIT')}</div>
              <div className="text-lg font-bold text-gray-800">{profile.indices.QIT}</div>
              <div className="text-xs text-gray-600 italic">
                {zoneForIndexOrQIT(profile.indices.QIT)}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Zones des sous-tests */}
      {profile.subtests.length > 0 && (
        <section>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Zones des sous-tests</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {profile.subtests.map((subtest) => (
              <div
                key={subtest.key}
                className="bg-gray-50 rounded-lg p-2 border border-gray-200"
              >
                <div className="text-xs font-medium text-gray-600 truncate">
                  {subtest.key}
                </div>
                <div className="text-sm font-bold text-gray-800">{subtest.score}</div>
                <div className="text-xs text-gray-500 italic">
                  {zoneForSubtest(subtest.score)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Forces et faiblesses */}
      <section>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Forces et faiblesses</h3>
        <div className="space-y-3">
          {analysis.strengthsWeaknesses.length === 0 ? (
            <p className="text-gray-500 text-sm italic">
              Aucune force ou faiblesse significative identifiée
            </p>
          ) : (
            <div className="space-y-2">
              {analysis.strengthsWeaknesses.map((sw, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-2 p-2 rounded-lg ${
                    sw.polarity === 'fort'
                      ? 'bg-green-50 border border-green-200'
                      : 'bg-red-50 border border-red-200'
                  }`}
                >
                  {sw.polarity === 'fort' ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className="text-sm font-medium text-gray-800">
                    {sw.target === 'index' ? formatIndexLabel(sw.key) : sw.key}
                  </span>
                  <span className="text-xs text-gray-600">({sw.value})</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      sw.kind === 'absolu'
                        ? 'bg-blue-100 text-blue-700'
                        : sw.kind === 'relatif marqué'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}
                  >
                    {sw.kind === 'absolu'
                      ? 'absolu'
                      : sw.kind === 'relatif marqué'
                      ? 'relatif marqué'
                      : 'relatif'}
                    {sw.delta && ` (Δ${sw.delta > 0 ? '+' : ''}${sw.delta})`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Homogénéité */}
      <section>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">Homogénéité</h3>
        <div
          className={`flex items-center gap-3 p-3 rounded-lg ${
            analysis.homogeneity.isHomogeneous
              ? 'bg-green-50 border border-green-200'
              : 'bg-orange-50 border border-orange-200'
          }`}
        >
          {analysis.homogeneity.isHomogeneous ? (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <AlertCircle className="h-5 w-5 text-orange-600" />
          )}
          <div>
            <div className="font-medium text-gray-800">
              Profil {analysis.homogeneity.isHomogeneous ? 'homogène' : 'hétérogène'}
            </div>
            <div className="text-sm text-gray-600">
              {analysis.homogeneity.details}
            </div>
          </div>
        </div>
      </section>

      {/* QIT interprétable */}
      <section>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">QIT interprétable</h3>
        <div
          className={`flex items-center gap-3 p-3 rounded-lg ${
            analysis.qitInterpretation.interpretable
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
          }`}
        >
          {analysis.qitInterpretation.interpretable ? (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-600" />
          )}
          <div className="flex-1">
            <div className="font-medium text-gray-800">
              {analysis.qitInterpretation.interpretable
                ? 'QIT interprétable'
                : 'QIT non interprétable'}
            </div>
            <div className="text-sm text-gray-600">
              {analysis.qitInterpretation.details}
            </div>
            {analysis.qitInterpretation.recommendGAI && (
              <div className="mt-2 text-sm font-medium text-purple-700">
                💡 Recommandation : utiliser l'IAG/GAI
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bloc texte prêt à coller */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-700">Bloc texte pour le bilan</h3>
          <button
            onClick={() => copyToClipboard(fullReportText)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-redakia-primary to-blue-600 text-white rounded-lg hover:from-redakia-primary-dark hover:to-blue-700 transition-all duration-200 text-sm font-medium"
          >
            <Copy className="h-4 w-4" />
            Copier
          </button>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="space-y-3 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            <p>
              <strong>Résumé global.</strong> {analysis.report.resumeGlobal}
            </p>
            <p>
              <strong>Forces / faiblesses.</strong> {analysis.report.forcesFaiblesses}
            </p>
            <p>
              <strong>Homogénéité & QIT.</strong> {analysis.report.homogeneiteQIT}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

