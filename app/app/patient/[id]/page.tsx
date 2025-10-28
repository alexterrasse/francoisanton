"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, ArrowLeft, Calendar, User as UserIcon, Plus, FileText } from "lucide-react";
import Modal from '@/components/Modal';
import ConfirmModal from '@/components/ConfirmModal';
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
  const [selectedEvaluationType, setSelectedEvaluationType] = useState('WISC-V');
  const { modal, confirmModal, showModal, showConfirm, closeModal, closeConfirmModal } = useModal();

  // Calculer l'âge chronologique précis (années, mois, jours)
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
      'danger'
    );
  };

  const deleteEvaluation = async (evaluationId: string) => {
    if (!user) {
      console.error('Utilisateur non connecté');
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
        showModal('Erreur', 'Erreur lors de la suppression de l\'évaluation', 'error');
        return;
      }

      // Recharger la liste des évaluations
      loadEvaluations();
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'évaluation:', error);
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
      <div className="max-w-7xl mx-auto py-12 px-6 sm:px-8 lg:px-10">
        <div className="px-4 py-6 sm:px-0">
          {/* En-tête */}
          <div className="flex items-center gap-6 mb-12">
            <button
              onClick={() => router.push("/app")}
              className="group flex items-center gap-3 text-gray-600 hover:text-redakia-primary transition-colors duration-300"
            >
              <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform duration-300" />
              Retour
            </button>
            <div>
              <h1 className="text-4xl font-bold text-redakia-text-primary">
                {patient.prenom} {patient.nom}
              </h1>
              <p className="text-lg text-redakia-text-secondary">
                Dossier patient
              </p>
            </div>
          </div>

          {/* Informations du patient */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 mb-8">
            <h2 className="text-2xl font-bold text-redakia-text-primary mb-6">
              Informations personnelles
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Nom complet</p>
                  <p className="font-semibold text-gray-900 text-lg">
                    {patient.prenom} {patient.nom}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Date de naissance</p>
                  <p className="font-semibold text-gray-900 text-lg">
                    {new Date(patient.date_naissance).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center">
                  <span className="text-2xl">🎂</span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Âge</p>
                  <p className="font-semibold text-gray-900 text-lg">
                    {calculateAge(patient.date_naissance)} ans
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Dossier créé le</p>
                  <p className="font-semibold text-gray-900 text-lg">
                    {new Date(patient.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section évaluations */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-redakia-text-primary">
                Bilans et évaluations
              </h2>
              <button
                onClick={() => setShowAddEvaluation(true)}
                className="group bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                <span>Ajouter une évaluation</span>
              </button>
            </div>

            {evaluations.length === 0 ? (
            <div className="text-center py-8">
              <div className="h-12 w-12 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <FileText className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucune évaluation
              </h3>
              <p className="text-gray-500 mb-4">
                  Commencez par ajouter une évaluation pour ce patient.
              </p>
              <button
                  onClick={() => setShowAddEvaluation(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                  Créer la première évaluation
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {evaluations.map((evaluation) => (
                  <div key={evaluation.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {evaluation.type_evaluation}
                          </h3>
                          <p className="text-sm text-gray-500">
                            Évaluation du {new Date(evaluation.date_evaluation).toLocaleDateString('fr-FR')}
                          </p>
                          <p className="text-xs text-gray-400">
                            Créée le {new Date(evaluation.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => router.push(`/app/protocole/wisc/${patient.id}`)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors text-sm"
                        >
                          Compléter le protocole
                        </button>
                        <button
                          onClick={() => handleDeleteEvaluation(evaluation.id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors text-sm"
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
          {showAddEvaluation && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-md w-full p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Nouvelle évaluation
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type d'évaluation
                    </label>
                    <select
                      value={selectedEvaluationType}
                      onChange={(e) => setSelectedEvaluationType(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="WISC-V">WISC-V</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date d'évaluation
                    </label>
                    <input
                      type="date"
                      defaultValue={new Date().toISOString().split('T')[0]}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowAddEvaluation(false)}
                    className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleAddEvaluation}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
                  >
                    Créer l'évaluation
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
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
    </main>
  );
}
