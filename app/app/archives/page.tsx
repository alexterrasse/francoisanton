"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, ArrowLeft, Archive, Calendar, Clock, User as UserIcon, RotateCcw, Trash2 } from "lucide-react";
import { useNotifications } from "@/contexts/NotificationContext";

interface ArchivedPatient {
  id: string;
  nom: string;
  prenom: string;
  date_naissance: string;
  user_id: string;
  archived_at: string;
  original_created_at: string;
}

export default function ArchivesPage() {
  const router = useRouter();
  const { showSuccess, showError } = useNotifications();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [archivedPatients, setArchivedPatients] = useState<ArchivedPatient[]>([]);
  const [showUnarchiveConfirm, setShowUnarchiveConfirm] = useState<ArchivedPatient | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<ArchivedPatient | null>(null);
  const [unarchiving, setUnarchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  // Charger les patients archivés
  const loadArchivedPatients = async () => {
    if (!user) {
      console.log('❌ Pas d\'utilisateur connecté pour charger les archives');
      return;
    }
    
    console.log('🔍 Chargement des archives pour user:', user.id);
    
    try {
      const { data, error } = await supabase
        .from('patient_archives')
        .select('*')
        .eq('user_id', user.id)
        .order('original_created_at', { ascending: false }); // Tri par date de création

      console.log('📊 Résultat de la requête archives:', { data, error });

      if (error) {
        console.error('❌ Erreur lors du chargement des archives:', error);
        return;
      }

      console.log('✅ Archives chargées:', data?.length || 0, 'patients');
      setArchivedPatients(data || []);
    } catch (error) {
      console.error('❌ Erreur lors du chargement des archives:', error);
    }
  };

  // Désarchiver un patient
  const handleUnarchivePatient = (patient: ArchivedPatient) => {
    setShowUnarchiveConfirm(patient);
  };

  const confirmUnarchivePatient = async () => {
    if (!user || !showUnarchiveConfirm) return;
    
    setUnarchiving(true);
    try {
      // Restaurer dans la table principale
      const { error: insertError } = await supabase
        .from('patients')
        .insert({
          id: showUnarchiveConfirm.id,
          nom: showUnarchiveConfirm.nom,
          prenom: showUnarchiveConfirm.prenom,
          date_naissance: showUnarchiveConfirm.date_naissance,
          user_id: user.id,
          created_at: showUnarchiveConfirm.original_created_at
        });

      if (insertError) {
        console.error('Erreur lors de la restauration:', insertError);
        showError('Erreur', 'Erreur lors de la restauration du dossier');
        return;
      }

      // Supprimer des archives
      const { error: deleteError } = await supabase
        .from('patient_archives')
        .delete()
        .eq('id', showUnarchiveConfirm.id)
        .eq('user_id', user.id);

      if (deleteError) {
        console.error('Erreur lors de la suppression des archives:', deleteError);
        showError('Erreur', 'Erreur lors de la suppression des archives');
        return;
      }

      // Recharger la liste
      await loadArchivedPatients();
      setShowUnarchiveConfirm(null);
      showSuccess('Succès', `Dossier de ${showUnarchiveConfirm.prenom} ${showUnarchiveConfirm.nom} restauré avec succès !`);
    } catch (error) {
      console.error('Erreur lors du désarchivage:', error);
      showError('Erreur', 'Erreur lors du désarchivage');
    } finally {
      setUnarchiving(false);
    }
  };

  // Supprimer définitivement un patient archivé
  const handleDeletePatient = (patient: ArchivedPatient) => {
    setShowDeleteConfirm(patient);
  };

  const confirmDeletePatient = async () => {
    if (!user || !showDeleteConfirm) return;
    
    setDeleting(true);
    try {
      const { error } = await supabase
        .from('patient_archives')
        .delete()
        .eq('id', showDeleteConfirm.id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Erreur lors de la suppression:', error);
        showError('Erreur', 'Erreur lors de la suppression du dossier');
        return;
      }

      // Recharger la liste
      await loadArchivedPatients();
      setShowDeleteConfirm(null);
      showSuccess('Succès', `Dossier de ${showDeleteConfirm.prenom} ${showDeleteConfirm.nom} supprimé définitivement !`);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      showError('Erreur', 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    // Vérifier l'état de connexion
    supabase.auth.getUser().then(({ data: { user } }) => {
      console.log('🔐 Utilisateur récupéré:', user?.id);
      setUser(user);
      if (user) {
        loadArchivedPatients();
      }
      setLoading(false);
    });

    // Écouter les changements d'état
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('🔄 Changement d\'état auth:', event, session?.user?.id);
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setArchivedPatients([]);
        } else if (session?.user) {
          setUser(session.user);
          loadArchivedPatients();
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Recharger les archives quand l'utilisateur change
  useEffect(() => {
    if (user) {
      console.log('👤 Utilisateur défini, rechargement des archives...');
      loadArchivedPatients();
    }
  }, [user]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto mb-4 text-black" />
          <p className="text-gray-600">Chargement...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return null; // Redirection en cours
  }

  return (
    <>
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {/* En-tête */}
            <div className="flex items-center gap-4 mb-8">
              <button
                onClick={() => router.push("/app")}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Archives
                </h1>
                <p className="text-gray-600">
                  Dossiers patients archivés ({archivedPatients.length})
                </p>
              </div>
            </div>

            {/* Liste des patients archivés */}
            <div className="bg-white shadow rounded-lg">
              {archivedPatients.length === 0 ? (
                <div className="p-8 text-center">
                  <Archive className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun dossier archivé
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Les dossiers archivés apparaîtront ici.
                  </p>
                  <button
                    onClick={() => router.push("/app")}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
                  >
                    Retour aux dossiers actifs
                  </button>
                </div>
              ) : (
                <div className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Dossiers archivés ({archivedPatients.length})
                  </h2>
                  <div className="space-y-3">
                    {archivedPatients.map((patient) => (
                      <div key={patient.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-gray-50">
                        <div className="flex items-center gap-4">
                          <div className="flex-shrink-0">
                            <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
                              <Archive className="h-5 w-5 text-gray-600" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 text-lg">
                              {patient.prenom} {patient.nom}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                Né(e) le {new Date(patient.date_naissance).toLocaleDateString('fr-FR')}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                Créé le {new Date(patient.original_created_at).toLocaleDateString('fr-FR')}
                              </div>
                              <div className="flex items-center gap-1">
                                <Archive className="h-4 w-4" />
                                Archivé le {new Date(patient.archived_at).toLocaleDateString('fr-FR')}
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 font-medium mt-1">
                              Âge : {calculateAge(patient.date_naissance)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded">
                              ARCHIVÉ
                            </div>
                            <button
                              onClick={() => handleUnarchivePatient(patient)}
                              disabled={unarchiving}
                              className="group bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                              <RotateCcw className="h-4 w-4" />
                              <span>Restaurer</span>
                            </button>
                            <button
                              onClick={() => handleDeletePatient(patient)}
                              disabled={deleting}
                              className="group bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal de confirmation de désarchivage */}
      {showUnarchiveConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full p-6 border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Restaurer le dossier
              </h3>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir restaurer le dossier de <strong>{showUnarchiveConfirm.prenom} {showUnarchiveConfirm.nom}</strong> ?
                <br />
                Il sera de nouveau visible dans votre tableau de bord.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowUnarchiveConfirm(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmUnarchivePatient}
                  disabled={unarchiving}
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {unarchiving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Restauration...</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-4 w-4" />
                      <span>Restaurer</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full p-6 border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Supprimer définitivement
              </h3>
              <p className="text-gray-600 mb-6">
                Êtes-vous sûr de vouloir supprimer définitivement le dossier de <strong>{showDeleteConfirm.prenom} {showDeleteConfirm.nom}</strong> ?
                <br />
                <span className="text-red-600 font-medium">Cette action est irréversible !</span>
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmDeletePatient}
                  disabled={deleting}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {deleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Suppression...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      <span>Supprimer</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}