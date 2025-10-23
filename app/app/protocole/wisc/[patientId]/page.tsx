"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/browser';
import { ArrowLeft, Save, RotateCcw, User, Calendar, Brain, Eye, Zap, MemoryStick, Clock, FileText, BarChart3 } from 'lucide-react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import WISCCharts from '@/components/WISCCharts';
import Modal from '@/components/Modal';
import ConfirmModal from '@/components/ConfirmModal';
import { useModal } from '@/hooks/useModal';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  date_naissance: string;
}

interface WISCData {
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

export default function WISCProtocolPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.patientId as string;
  const [patient, setPatient] = useState<Patient | null>(null);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bilanGenerated, setBilanGenerated] = useState<string | null>(null);
  const [editingBilan, setEditingBilan] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  
  // États pour l'interface "Suggérer à l'IA"
  const [suggestionText, setSuggestionText] = useState('');
  const [submittingSuggestion, setSubmittingSuggestion] = useState(false);
  const [suggestionSuccess, setSuggestionSuccess] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [qitInterpretable, setQitInterpretable] = useState(true);
  const { modal, confirmModal, showModal, showConfirm, closeModal, closeConfirmModal } = useModal();
  const [wiscData, setWiscData] = useState<WISCData>({
    // QIT
    qit_score: 0,
    qit_analyse: '',
    
    // ICV
    icv_score: 0,
    icv_analyse: '',
    icv_similitudes_ns: 0,
    icv_similitudes_obs: '',
    icv_vocabulaire_ns: 0,
    icv_vocabulaire_obs: '',
    
    // ICV - Subtests complémentaires
    icv_comprehension_enabled: false,
    icv_comprehension_ns: 0,
    icv_comprehension_obs: '',
    icv_information_enabled: false,
    icv_information_ns: 0,
    icv_information_obs: '',
    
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
    
    // IRF - Subtests complémentaires
    irf_arithmetique_enabled: false,
    irf_arithmetique_ns: 0,
    irf_arithmetique_obs: '',
    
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
    
    // IMT - Subtests complémentaires
    imt_lettres_chiffres_enabled: false,
    imt_lettres_chiffres_ns: 0,
    imt_lettres_chiffres_obs: '',
    
    // IVT
    ivt_score: 0,
    ivt_analyse: '',
    ivt_code_ns: 0,
    ivt_code_obs: '',
    ivt_symbole_ns: 0,
    ivt_symbole_obs: '',
    
    // IVT - Subtests complémentaires
    ivt_barrages_enabled: false,
    ivt_barrages_ns: 0,
    ivt_barrages_obs: '',
    
    // Conclusion
    conclusion: ''
  });


  useEffect(() => {
    loadPatient();
  }, [patientId]);

  // Charger le brouillon quand le patient et l'utilisateur sont chargés
  useEffect(() => {
    if (patient && user) {
      loadDraft();
    }
  }, [patient, user]);

  // Détecter quand l'utilisateur essaie de quitter la page (version simplifiée)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  // Sauvegarde automatique avec debounce (2 secondes après le dernier changement)
  // Temporairement désactivé pour déboguer
  // useEffect(() => {
  //   if (!patient || !user) return;
    
  //   const timeoutId = setTimeout(() => {
  //     saveDraft();
  //   }, 2000);

  //   return () => clearTimeout(timeoutId);
  // }, [wiscData, patient, user]);

  const loadPatient = async () => {
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      if (!currentUser) {
        router.push('/auth');
        return;
      }

      const { data: patientData, error } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .eq('user_id', currentUser.id)
        .single();

      if (error) {
        console.error('Erreur lors du chargement du patient:', error);
        router.push('/app');
        return;
      }

      if (patientData) {
        setPatient(patientData);
      }
    } catch (error) {
      console.error('Erreur:', error);
      router.push('/app');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof WISCData, value: string | number | boolean) => {
    setWiscData(prev => ({
      ...prev,
      [field]: value
    }));
    setHasUnsavedChanges(true);
  };

  // Sauvegarde automatique des brouillons
  const saveDraft = async () => {
    if (!user || !patient) {
      console.log('Sauvegarde annulée - user ou patient manquant:', { user: !!user, patient: !!patient });
      return;
    }
    
    console.log('Tentative de sauvegarde:', {
      patient_id: patient.id,
      user_id: user.id,
      protocol_type: 'wisc'
    });
    
    setAutoSaving(true);
    
    // Sauvegarde dans localStorage en premier (toujours fonctionne)
    const draftKey = `wisc_draft_${patient.id}_${user.id}`;
    localStorage.setItem(draftKey, JSON.stringify({
      data: wiscData,
      timestamp: new Date().toISOString()
    }));
    console.log('Sauvegardé dans localStorage');
    
    try {
      // Essayer Supabase aussi
      const { error } = await supabase
        .from('protocol_drafts')
        .upsert({
          patient_id: patient.id,
          user_id: user.id,
          protocol_type: 'wisc',
          data: wiscData,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('Erreur Supabase (mais localStorage OK):', error);
      } else {
        console.log('Sauvegardé dans Supabase aussi');
      }
    } catch (err) {
      console.error('Erreur Supabase (mais localStorage OK):', err);
    }
    
    setLastSaved(new Date());
    setHasUnsavedChanges(false);
    setAutoSaving(false);
  };

  // Fonction pour gérer les actions avec confirmation
  const handleActionWithConfirmation = (action: () => void) => {
    if (hasUnsavedChanges) {
      setPendingAction(() => action);
      setShowSaveModal(true);
    } else {
      action();
    }
  };

  // Gérer les réponses du modal
  const handleSaveAndContinue = async () => {
    await saveDraft();
    setShowSaveModal(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleDiscardAndContinue = () => {
    setShowSaveModal(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleCancel = () => {
    setShowSaveModal(false);
    setPendingAction(null);
  };

  // Charger un brouillon existant
  const loadDraft = async () => {
    if (!user || !patient) return;
    
    console.log('Tentative de chargement du brouillon...');
    
    // D'abord essayer localStorage (toujours fonctionne)
    const draftKey = `wisc_draft_${patient.id}_${user.id}`;
    const localDraft = localStorage.getItem(draftKey);
    
    if (localDraft) {
      try {
        const parsed = JSON.parse(localDraft);
        setWiscData(parsed.data);
        setLastSaved(new Date(parsed.timestamp));
        console.log('Brouillon chargé depuis localStorage:', parsed.timestamp);
        return; // Pas besoin d'essayer Supabase
      } catch (err) {
        console.log('Erreur parsing localStorage:', err);
      }
    }
    
    // Si pas de localStorage, essayer Supabase
    try {
      const { data, error } = await supabase
        .from('protocol_drafts')
        .select('data, updated_at')
        .eq('patient_id', patient.id)
        .eq('user_id', user.id)
        .eq('protocol_type', 'wisc');

      console.log('Résultat du chargement Supabase:', { data, error });

      if (data && data.length > 0 && !error) {
        setWiscData(data[0].data);
        setLastSaved(new Date(data[0].updated_at));
        console.log('Brouillon chargé depuis Supabase:', data[0].updated_at);
      } else {
        console.log('Aucun brouillon trouvé');
      }
    } catch (err) {
      console.log('Erreur lors du chargement Supabase:', err);
    }
  };

  const handleSave = async () => {
    console.log('handleSave appelé');
    console.log('Patient:', patient);
    console.log('User:', user);
    console.log('WiscData:', wiscData);
    
    if (!patient || !user) {
      showModal('Erreur', 'Patient ou utilisateur non trouvé', 'error');
      return;
    }
    
    setSaving(true);
    try {
      // Récupérer les préférences utilisateur
      const { data: userPreferences } = await supabase
        .from('user_preferences')
        .select('preference_text')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: true });

      // Envoyer les données à l'API pour générer le bilan
      const response = await fetch('/api/mistral/generate-wisc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patient: patient,
          wiscData: {
            ...wiscData,
            qit_interpretable: qitInterpretable
          },
          userId: user?.id,
          userPreferences: userPreferences || []
        }),
      });

      const result = await response.json();
      console.log('Réponse complète de l\'API:', result);
      
      if (result.success) {
        console.log('Bilan généré avec succès:', result);
        console.log('Bilan reçu:', result.bilan);
        console.log('Toutes les clés de result:', Object.keys(result));
        
        // Essayer différentes clés possibles
        const bilan = result.bilan || result.data || result.content || result.text || result.message;
        console.log('Bilan trouvé:', bilan);
        
        if (bilan) {
          // S'assurer que c'est une chaîne
          const bilanString = typeof bilan === 'string' ? bilan : JSON.stringify(bilan);
          setBilanGenerated(bilanString);
        } else {
          console.error('Aucun bilan trouvé dans la réponse');
          showModal('Erreur', 'Aucun bilan généré', 'error');
        }
      } else {
        console.log('Erreur dans la réponse:', result);
        showModal('Erreur', 'Erreur lors de la génération du bilan', 'error');
      }
    } catch (error) {
      console.error('Erreur lors de la génération:', error);
      showModal('Erreur', 'Erreur lors de la génération du bilan', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitSuggestion = async () => {
    if (!suggestionText.trim() || !user) return;
    
    setSubmittingSuggestion(true);
    try {
      // Enregistrer directement via Supabase client
      const { data, error } = await supabase
        .from('user_preferences')
        .insert({
          user_id: user.id,
          preference_text: suggestionText.trim(),
          is_active: true
        })
        .select()
        .single();

      if (error) {
        throw new Error('Erreur lors de l\'enregistrement de la suggestion');
      }

      setSuggestionText('');
      setSuggestionSuccess(true);
      
      // Régénérer le bilan avec les nouvelles préférences
      await handleSave();
      
      // Masquer le message de succès après 3 secondes
      setTimeout(() => setSuggestionSuccess(false), 3000);
      
    } catch (error) {
      console.error('Erreur lors de la soumission de la suggestion:', error);
      showModal('Erreur', 'Erreur lors de l\'enregistrement de votre suggestion', 'error');
    } finally {
      setSubmittingSuggestion(false);
    }
  };

  const handleResetAI = async () => {
    if (!user) return;
    
    setResetting(true);
    try {
      // Désactiver toutes les préférences de l'utilisateur (soft delete)
      const { error } = await supabase
        .from('user_preferences')
        .update({ is_active: false })
        .eq('user_id', user.id);

      if (error) {
        throw new Error('Erreur lors de la réinitialisation');
      }

      setShowResetModal(false);
      setSuggestionSuccess(true);
      
      // Régénérer le bilan avec le prompt de base
      await handleSave();
      
      // Masquer le message de succès après 3 secondes
      setTimeout(() => setSuggestionSuccess(false), 3000);
      
    } catch (error) {
      console.error('Erreur lors de la réinitialisation:', error);
      showModal('Erreur', 'Erreur lors de la réinitialisation de l\'IA', 'error');
    } finally {
      setResetting(false);
    }
  };

  const calculateAge = (dateNaissance: string) => {
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    let monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
      monthDiff += 12;
    }
    
    const dayDiff = today.getDate() - birthDate.getDate();
    
    return { years: age, months: monthDiff, days: dayDiff };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du protocole...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Patient non trouvé</p>
          <button
            onClick={() => router.push('/app')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Retour au tableau de bord
          </button>
        </div>
      </div>
    );
  }

  const age = calculateAge(patient.date_naissance);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header élégant */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <button
                onClick={() => handleActionWithConfirmation(() => router.back())}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="font-medium">Retour</span>
                {hasUnsavedChanges && <span className="text-orange-500 text-xs">●</span>}
              </button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Protocole WISC-V
                </h1>
                <div className="flex items-center space-x-6 text-sm text-gray-600 mt-2">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span className="font-medium">{patient.prenom} {patient.nom}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {age.years} ans, {age.months} mois, {age.days} jours
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Indicateur de sauvegarde automatique */}
            <div className="flex items-center space-x-2 text-sm">
              {autoSaving ? (
                <div className="flex items-center space-x-2 text-blue-600">
                  <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                  <span>Sauvegarde...</span>
                </div>
              ) : lastSaved ? (
                <div className="flex items-center space-x-2 text-green-600">
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                  <span>Dernière sauvegarde: {lastSaved.toLocaleTimeString()}</span>
                </div>
              ) : hasUnsavedChanges ? (
                <div className="flex items-center space-x-2 text-orange-600">
                  <div className="h-2 w-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span>Modifications non sauvegardées</span>
                </div>
              ) : null}
              
              {/* Bouton de sauvegarde */}
              <button
                onClick={saveDraft}
                className="px-4 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>Sauvegarder</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-8">
          
          {/* Encadré d'information WISC */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <span className="text-yellow-600 font-bold text-sm">ℹ</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                  Information importante
                </h3>
                <p className="text-yellow-700 text-sm leading-relaxed">
                  <strong>Redakia n'effectue ni calcul automatique, ni analyse des points forts/faibles.</strong><br/>
                  Il s'agit uniquement d'un outil de rédaction, basé sur les données saisies par le professionnel.
                </p>
              </div>
            </div>
          </div>
          
        {/* Contexte de l'évaluation */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-indigo-100 rounded-xl">
                <FileText className="h-6 w-6 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Contexte de l'évaluation</h2>
            </div>
            
            <textarea
              value={wiscData.conclusion}
              onChange={(e) => handleInputChange('conclusion', e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none"
              placeholder="Contexte de l'évaluation : motif de consultation, circonstances de passation, observations générales sur l'attitude du patient, etc."
            />
          </div>
          
          {/* QIT - Quotient Intellectuel Total */}
          <div className={`bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6 transition-all duration-300 ${!qitInterpretable ? 'opacity-50 bg-gray-100' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">QIT (Quotient Intellectuel Total)</h2>
              </div>
              <button
                onClick={() => setQitInterpretable(!qitInterpretable)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  qitInterpretable 
                    ? 'bg-orange-100 hover:bg-orange-200 text-orange-700 border border-orange-300' 
                    : 'bg-green-100 hover:bg-green-200 text-green-700 border border-green-300'
                }`}
              >
                {qitInterpretable ? 'Non interprétable' : 'Interprétable'}
              </button>
            </div>
              
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-purple-800">Note globale calculée manuellement</h3>
                  <p className="text-sm text-purple-600">Saisissez le QIT calculé selon les normes WISC-V</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-700">Score QIT =</span>
                <input
                  type="number"
                  min="40"
                  max="160"
                  value={wiscData.qit_score || ''}
                  onChange={(e) => handleInputChange('qit_score', parseInt(e.target.value) || 0)}
                  className={`w-24 px-4 py-3 text-center border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all font-semibold text-lg ${!qitInterpretable ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  placeholder="100"
                  inputMode="numeric"
                  disabled={!qitInterpretable}
                />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Analyse du QIT</label>
                <textarea
                  value={wiscData.qit_analyse}
                  onChange={(e) => handleInputChange('qit_analyse', e.target.value)}
                  rows={3}
                  className={`w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all resize-none ${!qitInterpretable ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  placeholder="Analyse qualitative du QIT (performance globale, cohérence, etc.)"
                  disabled={!qitInterpretable}
                />
              </div>
            </div>
          </div>
          
          {/* ICV */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Brain className="h-6 w-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Indice de Compréhension Verbale</h2>
            </div>
            
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-gray-700">ICV =</span>
                <input
                  type="number"
                  min="40"
                  max="160"
                  value={wiscData.icv_score || ''}
                  onChange={(e) => handleInputChange('icv_score', parseInt(e.target.value) || 0)}
                  className="w-24 px-4 py-3 text-center border-2 border-blue-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-semibold text-lg"
                  placeholder="100"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Performance et analyse clinique de l'indice</label>
              <textarea
                value={wiscData.icv_analyse}
                onChange={(e) => handleInputChange('icv_analyse', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none"
                placeholder="Analyse qualitative brève de l'indice (force, fragilité, cohérence avec le profil ou le motif de consultation, etc.)"
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-700 border-b border-gray-200 pb-2">Subtests</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Similitudes</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.icv_similitudes_ns || ''}
                      onChange={(e) => handleInputChange('icv_similitudes_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.icv_similitudes_obs}
                    onChange={(e) => handleInputChange('icv_similitudes_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Vocabulaire</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.icv_vocabulaire_ns || ''}
                      onChange={(e) => handleInputChange('icv_vocabulaire_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.icv_vocabulaire_obs}
                    onChange={(e) => handleInputChange('icv_vocabulaire_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>
              </div>
              
              {/* Subtests complémentaires ICV */}
              <div className="mt-6">
                <h4 className="text-md font-semibold text-gray-600 mb-4">Subtests complémentaires (optionnels)</h4>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Compréhension */}
                  <div className={`rounded-xl p-6 border transition-all ${wiscData.icv_comprehension_enabled ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        checked={wiscData.icv_comprehension_enabled}
                        onChange={(e) => handleInputChange('icv_comprehension_enabled', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className={`text-sm font-medium ${wiscData.icv_comprehension_enabled ? 'text-gray-700' : 'text-gray-500'}`}>Compréhension</span>
                      {wiscData.icv_comprehension_enabled && (
                        <>
                          <span className="text-xs text-gray-500">NS =</span>
                          <input
                            type="number"
                            min="1"
                            max="19"
                            value={wiscData.icv_comprehension_ns || ''}
                            onChange={(e) => handleInputChange('icv_comprehension_ns', parseInt(e.target.value) || 0)}
                            className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                            placeholder="10"
                            inputMode="numeric"
                          />
                        </>
                      )}
                    </div>
                    {wiscData.icv_comprehension_enabled && (
                      <textarea
                        value={wiscData.icv_comprehension_obs}
                        onChange={(e) => handleInputChange('icv_comprehension_obs', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200 text-sm"
                        placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                      />
                    )}
                  </div>

                  {/* Information */}
                  <div className={`rounded-xl p-6 border transition-all ${wiscData.icv_information_enabled ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        checked={wiscData.icv_information_enabled}
                        onChange={(e) => handleInputChange('icv_information_enabled', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className={`text-sm font-medium ${wiscData.icv_information_enabled ? 'text-gray-700' : 'text-gray-500'}`}>Information</span>
                      {wiscData.icv_information_enabled && (
                        <>
                          <span className="text-xs text-gray-500">NS =</span>
                          <input
                            type="number"
                            min="1"
                            max="19"
                            value={wiscData.icv_information_ns || ''}
                            onChange={(e) => handleInputChange('icv_information_ns', parseInt(e.target.value) || 0)}
                            className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                            placeholder="10"
                            inputMode="numeric"
                          />
                        </>
                      )}
                    </div>
                    {wiscData.icv_information_enabled && (
                      <textarea
                        value={wiscData.icv_information_obs}
                        onChange={(e) => handleInputChange('icv_information_obs', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200 text-sm"
                        placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* IVS */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-xl">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Indice Visuo-Spatial</h2>
            </div>
            
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-gray-700">IVS =</span>
                <input
                  type="number"
                  min="40"
                  max="160"
                  value={wiscData.ivs_score || ''}
                  onChange={(e) => handleInputChange('ivs_score', parseInt(e.target.value) || 0)}
                  className="w-24 px-4 py-3 text-center border-2 border-green-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all font-semibold text-lg"
                  placeholder="100"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Performance et analyse clinique de l'indice</label>
              <textarea
                value={wiscData.ivs_analyse}
                onChange={(e) => handleInputChange('ivs_analyse', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all resize-none"
                placeholder="Analyse qualitative brève de l'indice (force, fragilité, cohérence avec le profil ou le motif de consultation, etc.)"
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-700 border-b border-gray-200 pb-2">Subtests</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Cubes</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.ivs_cubes_ns || ''}
                      onChange={(e) => handleInputChange('ivs_cubes_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.ivs_cubes_obs}
                    onChange={(e) => handleInputChange('ivs_cubes_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Puzzles visuels</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.ivs_puzzles_ns || ''}
                      onChange={(e) => handleInputChange('ivs_puzzles_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.ivs_puzzles_obs}
                    onChange={(e) => handleInputChange('ivs_puzzles_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* IRF */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-purple-100 rounded-xl">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Indice de Raisonnement Fluide</h2>
            </div>
            
            <div className="bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl p-6 border border-purple-100">
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-gray-700">IRF =</span>
                <input
                  type="number"
                  min="40"
                  max="160"
                  value={wiscData.irf_score || ''}
                  onChange={(e) => handleInputChange('irf_score', parseInt(e.target.value) || 0)}
                  className="w-24 px-4 py-3 text-center border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all font-semibold text-lg"
                  placeholder="100"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Performance et analyse clinique de l'indice</label>
              <textarea
                value={wiscData.irf_analyse}
                onChange={(e) => handleInputChange('irf_analyse', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all resize-none"
                placeholder="Analyse qualitative brève de l'indice (force, fragilité, cohérence avec le profil ou le motif de consultation, etc.)"
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-700 border-b border-gray-200 pb-2">Subtests</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Matrices</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.irf_matrices_ns || ''}
                      onChange={(e) => handleInputChange('irf_matrices_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.irf_matrices_obs}
                    onChange={(e) => handleInputChange('irf_matrices_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Balances</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.irf_balances_ns || ''}
                      onChange={(e) => handleInputChange('irf_balances_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.irf_balances_obs}
                    onChange={(e) => handleInputChange('irf_balances_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>
              </div>
              
              {/* Subtests complémentaires IRF */}
              <div className="mt-6">
                <h4 className="text-md font-semibold text-gray-600 mb-4">Subtests complémentaires (optionnels)</h4>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Arithmétique */}
                  <div className={`rounded-xl p-6 border transition-all ${wiscData.irf_arithmetique_enabled ? 'bg-purple-50 border-purple-200 shadow-sm' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        checked={wiscData.irf_arithmetique_enabled}
                        onChange={(e) => handleInputChange('irf_arithmetique_enabled', e.target.checked)}
                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                      />
                      <span className={`text-sm font-medium ${wiscData.irf_arithmetique_enabled ? 'text-gray-700' : 'text-gray-500'}`}>Arithmétique</span>
                      {wiscData.irf_arithmetique_enabled && (
                        <>
                          <span className="text-xs text-gray-500">NS =</span>
                          <input
                            type="number"
                            min="1"
                            max="19"
                            value={wiscData.irf_arithmetique_ns || ''}
                            onChange={(e) => handleInputChange('irf_arithmetique_ns', parseInt(e.target.value) || 0)}
                            className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-200"
                            placeholder="10"
                            inputMode="numeric"
                          />
                        </>
                      )}
                    </div>
                    {wiscData.irf_arithmetique_enabled && (
                      <textarea
                        value={wiscData.irf_arithmetique_obs}
                        onChange={(e) => handleInputChange('irf_arithmetique_obs', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-200 text-sm"
                        placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* IMT */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-orange-100 rounded-xl">
                <MemoryStick className="h-6 w-6 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Indice de Mémoire de Travail</h2>
            </div>
            
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-6 border border-orange-100">
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-gray-700">IMT =</span>
                <input
                  type="number"
                  min="40"
                  max="160"
                  value={wiscData.imt_score || ''}
                  onChange={(e) => handleInputChange('imt_score', parseInt(e.target.value) || 0)}
                  className="w-24 px-4 py-3 text-center border-2 border-orange-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all font-semibold text-lg"
                  placeholder="100"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Performance et analyse clinique de l'indice</label>
              <textarea
                value={wiscData.imt_analyse}
                onChange={(e) => handleInputChange('imt_analyse', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all resize-none"
                placeholder="Analyse qualitative brève de l'indice (force, fragilité, cohérence avec le profil ou le motif de consultation, etc.)"
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-700 border-b border-gray-200 pb-2">Subtests</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Mémoire des chiffres</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.imt_chiffres_ns || ''}
                      onChange={(e) => handleInputChange('imt_chiffres_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">ampan ordre direct</label>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={wiscData.imt_chiffres_direct || ''}
                        onChange={(e) => handleInputChange('imt_chiffres_direct', parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 text-center"
                        inputMode="numeric"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">ampan ordre inverse</label>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={wiscData.imt_chiffres_inverse || ''}
                        onChange={(e) => handleInputChange('imt_chiffres_inverse', parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 text-center"
                        inputMode="numeric"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">ampan ordre croissant</label>
                      <input
                        type="number"
                        min="1"
                        max="19"
                        value={wiscData.imt_chiffres_croissant || ''}
                        onChange={(e) => handleInputChange('imt_chiffres_croissant', parseInt(e.target.value) || 0)}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 text-center"
                        inputMode="numeric"
                      />
                    </div>
                  </div>
                  
                  <textarea
                    value={wiscData.imt_chiffres_obs}
                    onChange={(e) => handleInputChange('imt_chiffres_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Mémoire des images</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.imt_images_ns || ''}
                      onChange={(e) => handleInputChange('imt_images_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.imt_images_obs}
                    onChange={(e) => handleInputChange('imt_images_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>
              </div>
              
              {/* Subtests complémentaires IMT */}
              <div className="mt-6">
                <h4 className="text-md font-semibold text-gray-600 mb-4">Subtests complémentaires (optionnels)</h4>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Séquences lettres-chiffres */}
                  <div className={`rounded-xl p-6 border transition-all ${wiscData.imt_lettres_chiffres_enabled ? 'bg-orange-50 border-orange-200 shadow-sm' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        checked={wiscData.imt_lettres_chiffres_enabled}
                        onChange={(e) => handleInputChange('imt_lettres_chiffres_enabled', e.target.checked)}
                        className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className={`text-sm font-medium ${wiscData.imt_lettres_chiffres_enabled ? 'text-gray-700' : 'text-gray-500'}`}>Séquences lettres-chiffres</span>
                      {wiscData.imt_lettres_chiffres_enabled && (
                        <>
                          <span className="text-xs text-gray-500">NS =</span>
                          <input
                            type="number"
                            min="1"
                            max="19"
                            value={wiscData.imt_lettres_chiffres_ns || ''}
                            onChange={(e) => handleInputChange('imt_lettres_chiffres_ns', parseInt(e.target.value) || 0)}
                            className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-200"
                            placeholder="10"
                            inputMode="numeric"
                          />
                        </>
                      )}
                    </div>
                    {wiscData.imt_lettres_chiffres_enabled && (
                      <textarea
                        value={wiscData.imt_lettres_chiffres_obs}
                        onChange={(e) => handleInputChange('imt_lettres_chiffres_obs', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-200 text-sm"
                        placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* IVT */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-red-100 rounded-xl">
                <Clock className="h-6 w-6 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Indice de Vitesse de Traitement</h2>
            </div>
            
            <div className="bg-gradient-to-r from-red-50 to-rose-50 rounded-xl p-6 border border-red-100">
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-gray-700">IVT =</span>
                <input
                  type="number"
                  min="40"
                  max="160"
                  value={wiscData.ivt_score || ''}
                  onChange={(e) => handleInputChange('ivt_score', parseInt(e.target.value) || 0)}
                  className="w-24 px-4 py-3 text-center border-2 border-red-200 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-all font-semibold text-lg"
                  placeholder="100"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Performance et analyse clinique de l'indice</label>
              <textarea
                value={wiscData.ivt_analyse}
                onChange={(e) => handleInputChange('ivt_analyse', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-all resize-none"
                placeholder="Analyse qualitative brève de l'indice (force, fragilité, cohérence avec le profil ou le motif de consultation, etc.)"
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-700 border-b border-gray-200 pb-2">Subtests</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Code</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.ivt_code_ns || ''}
                      onChange={(e) => handleInputChange('ivt_code_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-red-500 focus:ring-1 focus:ring-red-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.ivt_code_obs}
                    onChange={(e) => handleInputChange('ivt_code_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-1 focus:ring-red-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-medium text-gray-700">Symbole</span>
                    <span className="text-xs text-gray-500">NS =</span>
                    <input
                      type="number"
                      min="1"
                      max="19"
                      value={wiscData.ivt_symbole_ns || ''}
                      onChange={(e) => handleInputChange('ivt_symbole_ns', parseInt(e.target.value) || 0)}
                      className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-red-500 focus:ring-1 focus:ring-red-200"
                      placeholder="10"
                      inputMode="numeric"
                    />
                  </div>
                  <textarea
                    value={wiscData.ivt_symbole_obs}
                    onChange={(e) => handleInputChange('ivt_symbole_obs', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-1 focus:ring-red-200 text-sm"
                    placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                  />
                </div>
              </div>
              
              {/* Subtests complémentaires IVT */}
              <div className="mt-6">
                <h4 className="text-md font-semibold text-gray-600 mb-4">Subtests complémentaires (optionnels)</h4>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Barrages */}
                  <div className={`rounded-xl p-6 border transition-all ${wiscData.ivt_barrages_enabled ? 'bg-red-50 border-red-200 shadow-sm' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        checked={wiscData.ivt_barrages_enabled}
                        onChange={(e) => handleInputChange('ivt_barrages_enabled', e.target.checked)}
                        className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                      />
                      <span className={`text-sm font-medium ${wiscData.ivt_barrages_enabled ? 'text-gray-700' : 'text-gray-500'}`}>Barrages</span>
                      {wiscData.ivt_barrages_enabled && (
                        <>
                          <span className="text-xs text-gray-500">NS =</span>
                          <input
                            type="number"
                            min="1"
                            max="19"
                            value={wiscData.ivt_barrages_ns || ''}
                            onChange={(e) => handleInputChange('ivt_barrages_ns', parseInt(e.target.value) || 0)}
                            className="w-16 px-3 py-2 text-center border border-gray-300 rounded-lg focus:border-red-500 focus:ring-1 focus:ring-red-200"
                            placeholder="10"
                            inputMode="numeric"
                          />
                        </>
                      )}
                    </div>
                    {wiscData.ivt_barrages_enabled && (
                      <textarea
                        value={wiscData.ivt_barrages_obs}
                        onChange={(e) => handleInputChange('ivt_barrages_obs', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-1 focus:ring-red-200 text-sm"
                        placeholder="Observations qualitatives brèves : attention, motivation, réactions, difficultés, comportements, etc."
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>


          {/* Bouton Générer */}
          <div className="flex justify-center pt-8">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-12 py-4 rounded-2xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3 shadow-2xl hover:shadow-green-500/25 transition-all duration-300 text-lg font-semibold"
            >
              <FileText className="h-6 w-6" />
              <span>{saving ? 'Génération...' : 'Générer le rapport'}</span>
            </button>
          </div>

          {/* Graphiques WISC-V - Affichés seulement après génération du bilan */}
          {bilanGenerated && (
            <div className="pt-8">
              <WISCCharts wiscData={wiscData} />
            </div>
          )}

          {/* Zone d'édition du bilan */}
          <div className="bg-white rounded-lg shadow-lg border p-6 mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {editingBilan ? 'Éditeur de bilan' : 'Bilan généré'}
              </h2>
              <div className="flex space-x-3">
                {bilanGenerated && (
                  <>
                    <button
                      onClick={() => setEditingBilan(!editingBilan)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        editingBilan 
                          ? 'bg-green-600 hover:bg-green-700 text-white' 
                          : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                      }`}
                    >
                      {editingBilan ? 'Aperçu' : 'Modifier'}
                    </button>
                    <button
                      onClick={() => {
                        if (bilanGenerated) {
                          navigator.clipboard.writeText(bilanGenerated);
                        }
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Copier
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setBilanGenerated(null);
                    setEditingBilan(false);
                  }}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4 border">
              {bilanGenerated ? (
                editingBilan ? (
                  <textarea
                    value={bilanGenerated}
                    onChange={(e) => setBilanGenerated(e.target.value)}
                    className="w-full h-96 p-4 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Modifiez votre bilan ici..."
                  />
                ) : (
                  <pre className="whitespace-pre-wrap text-sm text-gray-700">
                    {bilanGenerated}
                  </pre>
                )
              ) : (
                <p className="text-gray-500 italic">Cliquez sur "Générer le rapport" pour voir le bilan ici.</p>
              )}
            </div>
            
            {/* Boutons d'action supplémentaires */}
            {bilanGenerated && editingBilan && (
              <div className="flex justify-end space-x-3 mt-4 pt-4 border-t">
                <button
                  onClick={() => {
                    // TODO: Sauvegarder le bilan modifié
                    showModal('Fonctionnalité à venir', 'Sauvegarde du bilan modifié', 'info');
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Enregistrer
                </button>
                <button
                  onClick={() => {
                    // TODO: Exporter en PDF
                    showModal('Fonctionnalité à venir', 'Export PDF du bilan', 'info');
                  }}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Exporter PDF
                </button>
              </div>
            )}

            {/* Interface "Suggérer à l'IA" */}
            {bilanGenerated && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mt-6 border border-blue-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Brain className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Suggérer à l'IA</h3>
                    <p className="text-sm text-gray-600">
                      Améliorez le style de vos bilans futurs en partageant vos préférences
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="suggestion" className="block text-sm font-medium text-gray-700 mb-2">
                      Votre suggestion de style
                    </label>
                    <textarea
                      id="suggestion"
                      value={suggestionText}
                      onChange={(e) => setSuggestionText(e.target.value)}
                      placeholder="Ex: 'éviter le mot neuropsychologique', 'conclusion plus courte', 'utiliser un ton plus concis'..."
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      💡 Cette suggestion sera appliquée à tous vos futurs bilans
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => setShowResetModal(true)}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                      >
                        Réinitialiser l'IA
                      </button>
                      <button
                        onClick={handleSubmitSuggestion}
                        disabled={!suggestionText.trim() || submittingSuggestion}
                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        {submittingSuggestion ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Envoi...</span>
                          </>
                        ) : (
                          <>
                            <span>Envoyer</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  
                  {suggestionSuccess && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
                      ✅ Suggestion enregistrée ! Le bilan va être régénéré avec vos préférences.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de confirmation pour réinitialiser l'IA */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full border border-white/20">
            <div className="p-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
                  <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-xl font-semibold text-gray-900">Réinitialiser l'IA</h3>
                  <p className="text-sm text-gray-600 mt-1">Cette action est irréversible</p>
                </div>
              </div>
            
              <div className="mb-6">
                <p className="text-gray-700 mb-3">
                  Êtes-vous sûr de vouloir réinitialiser l'IA ? Cette action va :
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Supprimer toutes vos préférences personnalisées</li>
                  <li>• Remettre l'IA à son état initial</li>
                  <li>• Régénérer le bilan actuel avec le prompt de base</li>
                </ul>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleResetAI}
                  disabled={resetting}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  {resetting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Réinitialisation...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirmer la réinitialisation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation de sauvegarde - Version moderne */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full border border-white/20">
            <div className="p-8">
              <div className="flex items-center mb-6">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                    <span className="text-orange-600 text-xl">⚠️</span>
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Modifications non sauvegardées
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Vous avez des modifications non sauvegardées
                  </p>
                </div>
              </div>
              
              <div className="mb-8">
                <p className="text-gray-700 leading-relaxed">
                  Que souhaitez-vous faire avec vos modifications en cours ?
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={handleSaveAndContinue}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  💾 Sauvegarder et continuer
                </button>
                <button
                  onClick={handleDiscardAndContinue}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200"
                >
                  🗑️ Ignorer et continuer
                </button>
                <button
                  onClick={handleCancel}
                  className="w-full bg-gray-50 hover:bg-gray-100 text-gray-600 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Modals */}
      <Modal
        isOpen={modal.isOpen}
        onClose={closeModal}
        title={modal.title}
        type={modal.type}
      >
        <p>{modal.message}</p>
      </Modal>
      
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
      />
    </div>
  );
}