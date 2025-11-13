"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, ArrowLeft, Calendar, User as UserIcon, Plus, FileText } from "lucide-react";
import UnifiedModal from '@/components/UnifiedModal';
import UnifiedConfirmModal from '@/components/UnifiedConfirmModal';
import { useModal } from '@/hooks/useModal';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  date_naissance: string;
  created_at: string;
}

interface Evaluation {
  id: string;
  type_evaluation: string;
  date_evaluation: string;
  created_at: string;
}

export default function PatientDetailPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [patientLoading, setPatientLoading] = useState(true);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [showAddEvaluation, setShowAddEvaluation] = useState(false);
  const [selectedEvaluationType, setSelectedEvaluationType] = useState<'WISC-V' | 'WAIS-IV'>('WISC-V');
  const autoSuggestedProtocolRef = useRef(false);
  const { modal, confirmModal, showModal, showConfirm, closeModal, closeConfirmModal } = useModal();

  // Calculer l'âge chronologique précis (années, mois, jours)
  const getAgeInYears = (dateNaissance: string) => {
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let years = today.getFullYear() - birthDate.getFullYear();

    const hasNotHadBirthdayThisYear =
      today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());

    if (hasNotHadBirthdayThisYear) {
      years -= 1;
    }

    return Math.max(0, years);
  };

  const calculateAge = (dateNaissance: string) => {
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();
    
    // Ajuster si les jours sont négatifs
    if (days < 0) {
      months--;
      // Obtenir le dernier jour du mois précédent
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }
    
    // Ajuster si les mois sont négatifs
    if (months < 0) {
      years--;
      months += 12;
    }
    
    // Formater l'affichage
    const parts = [];
    if (years > 0) parts.push(`${years} an${years > 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} mois`);
    if (days > 0) parts.push(`${days} jour${days > 1 ? 's' : ''}`);
    
    return parts.length > 0 ? parts.join(', ') : '0 jour';
  };

  useEffect(() => {
    // Vérifier l'état de connexion
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
      if (!user) {
        router.replace("/auth");
      }
      // Ne pas appeler loadPatient ici, attendre que user soit défini
    });

    // Écouter les changements d'état
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
        if (!session?.user) {
          router.replace("/auth");
        }
        // Ne pas appeler loadPatient ici non plus
      }
    );

    return () => subscription.unsubscribe();
  }, [router]);

  // Nouvel useEffect qui se déclenche quand user change
  useEffect(() => {
    if (user && patientId) {
      console.log('User défini, chargement du patient...', user.id, patientId);
      loadPatient();
    }
  }, [user, patientId]);

  useEffect(() => {
    if (!patient || autoSuggestedProtocolRef.current) return;
    if (!patient.date_naissance) {
      autoSuggestedProtocolRef.current = true;
      return;
    }

    const ageYears = getAgeInYears(patient.date_naissance);
    if (ageYears >= 16 && selectedEvaluationType === 'WISC-V') {
      setSelectedEvaluationType('WAIS-IV');
    }

    autoSuggestedProtocolRef.current = true;
  }, [patient, selectedEvaluationType]);

  const loadPatient = async () => {
    if (!user || !patientId) {
      console.log('Conditions non remplies - user:', user, 'patientId:', patientId);
      setPatientLoading(false);
      return;
    }
    
    try {
      setPatientLoading(true);
      console.log('=== DÉBUT CHARGEMENT PATIENT ===');
      console.log('Patient ID:', patientId);
      console.log('User ID:', user.id);
      console.log('User email:', user.email);
      
      // D'abord, vérifier si le patient existe pour cet utilisateur
      const { data: allPatients, error: allError } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', user.id);
      
      console.log('Tous les patients de cet utilisateur:', allPatients);
      console.log('Erreur lors du chargement de tous les patients:', allError);
      
      // Maintenant, essayer de charger le patient spécifique
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .eq('user_id', user.id)
        .single();

      console.log('Résultat de la requête spécifique:');
      console.log('Data:', data);
      console.log('Error:', error);

      if (error) {
        console.error('Erreur détaillée:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        setError(`Patient non trouvé ou accès non autorisé. Erreur: ${error.message}`);
        setPatientLoading(false);
        return;
      }

      if (!data) {
        console.error('Aucune donnée retournée');
        setError("Patient non trouvé dans la base de données");
        setPatientLoading(false);
        return;
      }

      console.log('✅ Patient trouvé avec succès:', data);
      setPatient(data);
      setError(null); // Clear any previous errors
      setPatientLoading(false);
      
      // Charger les évaluations du patient
      loadEvaluations();
    } catch (error) {
      console.error('Erreur générale lors du chargement du patient:', error);
      setError(`Erreur inattendue: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
      setPatientLoading(false);
    }
  };

  const loadEvaluations = async () => {
    if (!user || !patientId) return;
    
    try {
      const { data, error } = await supabase
        .from('evaluations')
        .select('*')
        .eq('patient_id', patientId)
        .eq('user_id', user.id)
        .order('date_evaluation', { ascending: false });

      if (error) {
        console.error('Erreur lors du chargement des évaluations:', error);
        return;
      }

      setEvaluations(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des évaluations:', error);
    }
  };

  const handleAddEvaluation = async () => {
    if (!user || !patient) return;

    try {
      const { error } = await supabase
        .from('evaluations')
        .insert({
          patient_id: patient.id,
          user_id: user.id,
          type_evaluation: selectedEvaluationType,
          date_evaluation: new Date().toISOString().split('T')[0],
        });

      if (error) {
        console.error('Erreur lors de la création de l\'évaluation:', error);
        return;
      }

      setShowAddEvaluation(false);
      loadEvaluations(); // Recharger la liste
    } catch (error) {
      console.error('Erreur lors de la création de l\'évaluation:', error);
    }
  };

  const handleNewProtocol = () => {
    showModal(
      'Fonctionnalité à venir',
      `Créer un nouveau bilan pour ${patient?.prenom} ${patient?.nom}`,
      'info'
    );
  };

  const handleDeleteEvaluation = async (evaluationId: string) => {
    showConfirm(
      'Supprimer l\'évaluation',
      'Êtes-vous sûr de vouloir supprimer cette évaluation ? Cette action est irréversible.',
      () => deleteEvaluation(evaluationId),
      'error'
    );
  };

  const deleteEvaluation = async (evaluationId: string) => {
    if (!user) {
      console.error('Utilisateur non connecté');
      closeConfirmModal(); // Fermer la modal même en cas d'erreur
      return;
    }

    try {
      const { error } = await supabase
        .from('evaluations')
        .delete()
        .eq('id', evaluationId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Erreur lors de la suppression de l\'évaluation:', error);
        closeConfirmModal(); // Fermer la modal de confirmation
        showModal('Erreur', 'Erreur lors de la suppression de l\'évaluation', 'error');
        return;
      }

      // Recharger la liste des évaluations
      loadEvaluations();
      closeConfirmModal(); // Fermer la modal après succès
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'évaluation:', error);
      closeConfirmModal(); // Fermer la modal de confirmation
      showModal('Erreur', 'Erreur lors de la suppression de l\'évaluation', 'error');
    }
  };

  // Écran de chargement principal (authentification)
  if (loading || !user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto mb-4 text-black" />
          <p className="text-gray-600">Chargement...</p>
        </div>
      </main>
    );
  }

  // Écran de chargement du patient
  if (patientLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto mb-4 text-black" />
          <p className="text-gray-600">Chargement du patient...</p>
        </div>
      </main>
    );
  }

  // Erreur de chargement
  if (error) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-red-800">{error}</p>
            </div>
            <button
              onClick={() => router.push("/app")}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              Retour au tableau de bord
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Patient non trouvé
  if (!patient) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <UserIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Patient non trouvé
              </h3>
              <p className="text-gray-500 mb-4">
                Ce patient n'existe pas ou vous n'avez pas l'autorisation d'y accéder.
              </p>
              <button
                onClick={() => router.push("/app")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                Retour au tableau de bord
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-redakia-bg-primary to-blue-50">
      <div className="max-w-6xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        {/* En-tête compact */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => router.push("/app")}
            className="group flex items-center gap-2 text-redakia-text-primary hover:text-redakia-primary transition-colors duration-300 font-medium"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform duration-300" />
            Retour
          </button>
          <div>
            <h1 className="text-xl font-bold text-redakia-text-primary">
              {patient.prenom} {patient.nom}
            </h1>
            <p className="text-xs text-redakia-text-secondary">
              Dossier patient
            </p>
          </div>
        </div>

        {/* Informations du patient - compact */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-4 mb-4">
          <h2 className="text-lg font-bold text-redakia-text-primary mb-3">
            Informations personnelles
          </h2>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-redakia-primary/10 to-redakia-primary/20 rounded-lg flex items-center justify-center">
                <UserIcon className="h-4 w-4 text-redakia-primary" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Nom</p>
                <p className="font-semibold text-gray-900 text-sm">
                  {patient.prenom} {patient.nom}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500/10 to-blue-600/20 rounded-lg flex items-center justify-center">
                <Calendar className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Naissance</p>
                <p className="font-semibold text-gray-900 text-sm">
                  {new Date(patient.date_naissance).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500/10 to-orange-600/20 rounded-lg flex items-center justify-center">
                <span className="text-sm">🎂</span>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Âge</p>
                <p className="font-semibold text-gray-900 text-sm">
                  {calculateAge(patient.date_naissance)} ans
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-gray-500/10 to-gray-600/20 rounded-lg flex items-center justify-center">
                <Calendar className="h-4 w-4 text-gray-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Créé le</p>
                <p className="font-semibold text-gray-900 text-sm">
                  {new Date(patient.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section évaluations - compact */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-redakia-text-primary">
              Bilans et évaluations
            </h2>
            <button
              onClick={() => setShowAddEvaluation(true)}
              className="group bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-3 py-1.5 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center gap-2 text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Ajouter</span>
            </button>
          </div>

            {evaluations.length === 0 ? (
            <div className="text-center py-6">
              <div className="h-10 w-10 mx-auto mb-3 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                  <FileText className="h-5 w-5 text-gray-500" />
              </div>
              <h3 className="text-base font-medium text-gray-900 mb-2">
                  Aucune évaluation
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                  Commencez par ajouter une évaluation pour ce patient.
              </p>
              <button
                  onClick={() => setShowAddEvaluation(true)}
                className="bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105 text-sm font-medium shadow-md hover:shadow-lg"
              >
                  Créer la première évaluation
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {evaluations.map((evaluation) => (
                  <div key={evaluation.id} className="border rounded-lg p-3 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 bg-gradient-to-br from-redakia-primary/10 to-redakia-primary/20 rounded-full flex items-center justify-center">
                          <FileText className="h-4 w-4 text-redakia-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm">
                            {evaluation.type_evaluation}
                          </h3>
                          <p className="text-xs text-gray-500">
                            Évaluation du {new Date(evaluation.date_evaluation).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (evaluation.type_evaluation === 'WAIS-IV') {
                              router.push(`/app/protocole/wais/${patient.id}`);
                              return;
                            }
                            router.push(`/app/protocole/wisc/${patient.id}`);
                          }}
                          className="bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-3 py-1.5 rounded-lg transition-all duration-200 hover:scale-105 text-xs font-medium shadow-sm hover:shadow-md"
                        >
                          Compléter
                        </button>
                        <button
                          onClick={() => handleDeleteEvaluation(evaluation.id)}
                          className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-3 py-1.5 rounded-lg transition-all duration-200 hover:scale-105 text-xs font-medium shadow-sm hover:shadow-md"
                        >
                          Supprimer
                        </button>
                      </div>
            </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        {/* Modal d'ajout d'évaluation */}
        <UnifiedModal
          isOpen={showAddEvaluation}
          onClose={() => setShowAddEvaluation(false)}
          title="Nouvelle évaluation"
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type d'évaluation
              </label>
              <select
                value={selectedEvaluationType}
                onChange={(e) => setSelectedEvaluationType(e.target.value as 'WISC-V' | 'WAIS-IV')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
              >
                <option value="WISC-V">WISC-V</option>
                <option value="WAIS-IV">WAIS-IV</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date d'évaluation
              </label>
              <input
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
          
          <div className="flex gap-3 pt-6">
            <button
              onClick={() => setShowAddEvaluation(false)}
              className="flex-1 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105"
            >
              Annuler
            </button>
            <button
              onClick={handleAddEvaluation}
              className="flex-1 bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105"
            >
              Créer l'évaluation
            </button>
          </div>
        </UnifiedModal>
      </div>
      
      {/* Modals unifiées */}
      <UnifiedModal
        isOpen={modal.isOpen}
        onClose={closeModal}
        title={modal.title}
        type={modal.type}
        size="sm"
      >
        <p className="text-gray-700">{modal.message}</p>
      </UnifiedModal>
      
      <UnifiedConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
      />
    </main>
  );
}
