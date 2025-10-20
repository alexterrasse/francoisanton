"use client";

import { useState } from 'react';
import { ArrowLeft, Save, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface WISCFormData {
  // ICV
  icv_score: number;
  icv_analyse: string;
  icv_similitudes_ns: number;
  icv_similitudes_obs: string;
  icv_vocabulaire_ns: number;
  icv_vocabulaire_obs: string;
  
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
  
  // IVT
  ivt_score: number;
  ivt_analyse: string;
  ivt_code_ns: number;
  ivt_code_obs: string;
  ivt_symbole_ns: number;
  ivt_symbole_obs: string;
  
  // Conclusion
  conclusion: string;
}

export default function WISCFormPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<WISCFormData>({
    // ICV
    icv_score: 0,
    icv_analyse: '',
    icv_similitudes_ns: 0,
    icv_similitudes_obs: '',
    icv_vocabulaire_ns: 0,
    icv_vocabulaire_obs: '',
    
    // IVS
    ivs_score: 0,
    ivs_analyse: '',
    ivs_cubes_ns: 0,
    ivs_cubes_obs: '',
    ivs_puzzles_ns: 0,
    ivs_puzzles_obs: '',
    
    // IRF
    irf_score: 0,
    irf_analyse: '',
    irf_matrices_ns: 0,
    irf_matrices_obs: '',
    irf_balances_ns: 0,
    irf_balances_obs: '',
    
    // IMT
    imt_score: 0,
    imt_analyse: '',
    imt_chiffres_ns: 0,
    imt_chiffres_direct: 0,
    imt_chiffres_inverse: 0,
    imt_chiffres_croissant: 0,
    imt_chiffres_obs: '',
    imt_images_ns: 0,
    imt_images_obs: '',
    
    // IVT
    ivt_score: 0,
    ivt_analyse: '',
    ivt_code_ns: 0,
    ivt_code_obs: '',
    ivt_symbole_ns: 0,
    ivt_symbole_obs: '',
    
    // Conclusion
    conclusion: ''
  });

  const handleInputChange = (field: keyof WISCFormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Données du formulaire WISC-V:', formData);
    alert('Formulaire sauvegardé !');
  };

  const handleReset = () => {
    setFormData({
      icv_score: 0, icv_analyse: '', icv_similitudes_ns: 0, icv_similitudes_obs: '', icv_vocabulaire_ns: 0, icv_vocabulaire_obs: '',
      ivs_score: 0, ivs_analyse: '', ivs_cubes_ns: 0, ivs_cubes_obs: '', ivs_puzzles_ns: 0, ivs_puzzles_obs: '',
      irf_score: 0, irf_analyse: '', irf_matrices_ns: 0, irf_matrices_obs: '', irf_balances_ns: 0, irf_balances_obs: '',
      imt_score: 0, imt_analyse: '', imt_chiffres_ns: 0, imt_chiffres_direct: 0, imt_chiffres_inverse: 0, imt_chiffres_croissant: 0, imt_chiffres_obs: '', imt_images_ns: 0, imt_images_obs: '',
      ivt_score: 0, ivt_analyse: '', ivt_code_ns: 0, ivt_code_obs: '', ivt_symbole_ns: 0, ivt_symbole_obs: '',
      conclusion: ''
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Retour</span>
              </button>
              <h1 className="text-2xl font-semibold text-gray-900">
                Protocole WISC-V
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* ICV */}
          <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">Indice de Compréhension Verbale</h2>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">ICV =</span>
              <input
                type="number"
                min="40"
                max="160"
                value={formData.icv_score || ''}
                onChange={(e) => handleInputChange('icv_score', parseInt(e.target.value) || 0)}
                className="w-20 text-center border rounded-md px-2 py-1"
                placeholder="100"
                inputMode="numeric"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Analyse de l'indice :</label>
              <textarea
                value={formData.icv_analyse}
                onChange={(e) => handleInputChange('icv_analyse', e.target.value)}
                className="w-full min-h-[100px] rounded-md border border-gray-300 p-2 text-sm"
                placeholder="Analyse de l'indice de compréhension verbale..."
              />
            </div>

            <div className="space-y-4">
              <div className="border-t border-gray-200 pt-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Similitudes (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.icv_similitudes_ns || ''}
                        onChange={(e) => handleInputChange('icv_similitudes_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.icv_similitudes_obs}
                        onChange={(e) => handleInputChange('icv_similitudes_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Vocabulaire (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.icv_vocabulaire_ns || ''}
                        onChange={(e) => handleInputChange('icv_vocabulaire_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.icv_vocabulaire_obs}
                        onChange={(e) => handleInputChange('icv_vocabulaire_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* IVS */}
          <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">Indice Visuo-Spatial</h2>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">IVS =</span>
              <input
                type="number"
                min="40"
                max="160"
                value={formData.ivs_score || ''}
                onChange={(e) => handleInputChange('ivs_score', parseInt(e.target.value) || 0)}
                className="w-20 text-center border rounded-md px-2 py-1"
                placeholder="100"
                inputMode="numeric"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Analyse de l'indice :</label>
              <textarea
                value={formData.ivs_analyse}
                onChange={(e) => handleInputChange('ivs_analyse', e.target.value)}
                className="w-full min-h-[100px] rounded-md border border-gray-300 p-2 text-sm"
                placeholder="Analyse de l'indice visuo-spatial..."
              />
            </div>

            <div className="space-y-4">
              <div className="border-t border-gray-200 pt-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Cubes (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.ivs_cubes_ns || ''}
                        onChange={(e) => handleInputChange('ivs_cubes_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.ivs_cubes_obs}
                        onChange={(e) => handleInputChange('ivs_cubes_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Puzzles visuels (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.ivs_puzzles_ns || ''}
                        onChange={(e) => handleInputChange('ivs_puzzles_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.ivs_puzzles_obs}
                        onChange={(e) => handleInputChange('ivs_puzzles_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* IRF */}
          <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">Indice de Raisonnement Fluide</h2>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">IRF =</span>
              <input
                type="number"
                min="40"
                max="160"
                value={formData.irf_score || ''}
                onChange={(e) => handleInputChange('irf_score', parseInt(e.target.value) || 0)}
                className="w-20 text-center border rounded-md px-2 py-1"
                placeholder="100"
                inputMode="numeric"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Analyse de l'indice :</label>
              <textarea
                value={formData.irf_analyse}
                onChange={(e) => handleInputChange('irf_analyse', e.target.value)}
                className="w-full min-h-[100px] rounded-md border border-gray-300 p-2 text-sm"
                placeholder="Analyse de l'indice de raisonnement fluide..."
              />
            </div>

            <div className="space-y-4">
              <div className="border-t border-gray-200 pt-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Matrices (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.irf_matrices_ns || ''}
                        onChange={(e) => handleInputChange('irf_matrices_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.irf_matrices_obs}
                        onChange={(e) => handleInputChange('irf_matrices_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Balances (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.irf_balances_ns || ''}
                        onChange={(e) => handleInputChange('irf_balances_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.irf_balances_obs}
                        onChange={(e) => handleInputChange('irf_balances_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* IMT */}
          <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">Indice de Mémoire de Travail</h2>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">IMT =</span>
              <input
                type="number"
                min="40"
                max="160"
                value={formData.imt_score || ''}
                onChange={(e) => handleInputChange('imt_score', parseInt(e.target.value) || 0)}
                className="w-20 text-center border rounded-md px-2 py-1"
                placeholder="100"
                inputMode="numeric"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Analyse de l'indice :</label>
              <textarea
                value={formData.imt_analyse}
                onChange={(e) => handleInputChange('imt_analyse', e.target.value)}
                className="w-full min-h-[100px] rounded-md border border-gray-300 p-2 text-sm"
                placeholder="Analyse de l'indice de mémoire de travail..."
              />
            </div>

            <div className="space-y-4">
              <div className="border-t border-gray-200 pt-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Mémoire des chiffres (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.imt_chiffres_ns || ''}
                        onChange={(e) => handleInputChange('imt_chiffres_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    
                    <div className="flex items-center gap-4 mb-2 text-xs text-gray-600">
                      <div className="flex items-center gap-1">
                        <span>ampan ordre direct :</span>
                        <input
                          type="number"
                          min="1"
                          max="19"
                          value={formData.imt_chiffres_direct || ''}
                          onChange={(e) => handleInputChange('imt_chiffres_direct', parseInt(e.target.value) || 0)}
                          className="w-12 text-center border rounded px-1 py-1"
                          placeholder="**"
                          inputMode="numeric"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span>ampan ordre inverse :</span>
                        <input
                          type="number"
                          min="1"
                          max="19"
                          value={formData.imt_chiffres_inverse || ''}
                          onChange={(e) => handleInputChange('imt_chiffres_inverse', parseInt(e.target.value) || 0)}
                          className="w-12 text-center border rounded px-1 py-1"
                          placeholder="**"
                          inputMode="numeric"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span>ampan ordre croissant :</span>
                        <input
                          type="number"
                          min="1"
                          max="19"
                          value={formData.imt_chiffres_croissant || ''}
                          onChange={(e) => handleInputChange('imt_chiffres_croissant', parseInt(e.target.value) || 0)}
                          className="w-12 text-center border rounded px-1 py-1"
                          placeholder="__"
                          inputMode="numeric"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.imt_chiffres_obs}
                        onChange={(e) => handleInputChange('imt_chiffres_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Mémoire des images (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.imt_images_ns || ''}
                        onChange={(e) => handleInputChange('imt_images_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.imt_images_obs}
                        onChange={(e) => handleInputChange('imt_images_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* IVT */}
          <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">Indice de Vitesse de Traitement</h2>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">IVT =</span>
              <input
                type="number"
                min="40"
                max="160"
                value={formData.ivt_score || ''}
                onChange={(e) => handleInputChange('ivt_score', parseInt(e.target.value) || 0)}
                className="w-20 text-center border rounded-md px-2 py-1"
                placeholder="100"
                inputMode="numeric"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Analyse de l'indice :</label>
              <textarea
                value={formData.ivt_analyse}
                onChange={(e) => handleInputChange('ivt_analyse', e.target.value)}
                className="w-full min-h-[100px] rounded-md border border-gray-300 p-2 text-sm"
                placeholder="Analyse de l'indice de vitesse de traitement..."
              />
            </div>

            <div className="space-y-4">
              <div className="border-t border-gray-200 pt-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Code (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.ivt_code_ns || ''}
                        onChange={(e) => handleInputChange('ivt_code_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.ivt_code_obs}
                        onChange={(e) => handleInputChange('ivt_code_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-700">Symbole (NS =</span>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={formData.ivt_symbole_ns || ''}
                        onChange={(e) => handleInputChange('ivt_symbole_ns', parseInt(e.target.value) || 0)}
                        className="w-16 text-center border rounded-md px-1 py-1"
                        placeholder="10"
                        inputMode="numeric"
                      />
                      <span className="text-sm text-gray-700">)</span>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Observation :</label>
                      <textarea
                        value={formData.ivt_symbole_obs}
                        onChange={(e) => handleInputChange('ivt_symbole_obs', e.target.value)}
                        className="w-full min-h-[80px] rounded-md border border-gray-300 p-2 text-sm"
                        placeholder="Observation..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Conclusion */}
          <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">Conclusion</h2>
            
            <textarea
              value={formData.conclusion}
              onChange={(e) => handleInputChange('conclusion', e.target.value)}
              className="w-full min-h-[120px] rounded-md border border-gray-300 p-2 text-sm"
              placeholder="Conclusion de l'évaluation WISC-V..."
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center space-x-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Réinitialiser</span>
            </button>
            
            <button
              type="submit"
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <Save className="h-4 w-4" />
              <span>Enregistrer</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}