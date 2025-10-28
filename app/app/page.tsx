"use client";

// Marquer comme dynamique pour éviter le cache
export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, LogOut, Plus, User as UserIcon, Calendar, Clock, MoreVertical, Edit, Archive, Trash2, Upload, FileText, X, Settings, Gift } from "lucide-react";
import ReferencePDFViewer from "@/components/ReferencePDFViewer";
import Modal from '@/components/Modal';
import ConfirmModal from '@/components/ConfirmModal';
import { useModal } from '@/hooks/useModal';
import { useAccess } from '@/hooks/useAccess';
import PaywallModal from '@/components/PaywallModal';

// Schéma de validation pour le formulaire de patient
const patientSchema = z.object({
  nom: z.string().min(1, "Le nom est obligatoire"),
  prenom: z.string().min(1, "Le prénom est obligatoire"),
  date_naissance: z.string().min(1, "La date de naissance est obligatoire"),
});

type PatientForm = z.infer<typeof patientSchema>;

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  date_naissance: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { hasAccess, isTester, isTesterValid, loading: accessLoading } = useAccess();
  const [showPaywall, setShowPaywall] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [creatingPatient, setCreatingPatient] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [deletingPatient, setDeletingPatient] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [updatingPatient, setUpdatingPatient] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState<Patient | null>(null);
  const { modal, confirmModal, showModal: showAppModal, showConfirm, closeModal, closeConfirmModal } = useModal();
  
  // États pour l'upload de bilans de référence
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showReferenceModal, setShowReferenceModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [referenceFiles, setReferenceFiles] = useState<any[]>([]);
  const [dragActive, setDragActive] = useState(false);

  // Fermer le menu en cliquant dans le vide
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openMenuId && !(event.target as Element).closest('.menu-container')) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openMenuId]);

  const form = useForm<PatientForm>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      nom: "",
      prenom: "",
      date_naissance: "",
    },
  });

  const editForm = useForm<PatientForm>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      nom: "",
      prenom: "",
      date_naissance: "",
    },
  });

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

  // Charger les patients avec sécurisation
  const loadPatients = async () => {
    if (!user) {
      console.log('⚠️ loadPatients appelé mais user non défini');
      return;
    }
    
    try {
      console.log('🔍 Chargement des patients pour user_id:', user.id);
      
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', user.id)
        .order('prenom', { ascending: true }); // Tri alphabétique par prénom

      if (error) {
        console.error('❌ Erreur lors du chargement des patients:', error);
        console.error('Détails de l\'erreur:', error.message, error.details, error.hint);
        setPatients([]); // S'assurer que la liste est vide en cas d'erreur
        return;
      }

      console.log('✅ Patients chargés:', data?.length || 0, 'enregistrements');
      setPatients(data || []);
      
      // Sauvegarde automatique locale pour éviter les pertes
      if (data && data.length > 0) {
        localStorage.setItem('redakia_backup_patients', JSON.stringify({
          data: data,
          timestamp: new Date().toISOString(),
          user_id: user.id
        }));
        console.log('💾 Sauvegarde locale créée');
      }
      
    } catch (error) {
      console.error('❌ Erreur critique lors du chargement des patients:', error);
    }
  };

  // Fonctions pour l'upload de bilans de référence
  const loadReferenceFiles = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('bilans_reference')
        .select('*')
        .eq('user_id', user.id)
        .order('uploaded_at', { ascending: false });
      
      if (error) {
        console.error('Erreur lors du chargement des fichiers:', error);
        return;
      }
      
      setReferenceFiles(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des fichiers:', error);
    }
  };

  useEffect(() => {
    // Vérifier l'état de connexion
    const checkAuth = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        console.log('Auth check:', { user: !!user, error });
        
        if (error) {
          console.error('Auth error:', error);
          router.replace("/auth");
          return;
        }
        
        if (!user) {
          console.log('No user, redirecting to auth');
          router.replace("/auth");
          return;
        }
        
        setUser(user);
        setLoading(false);
        
          // Charger les données immédiatement après avoir défini l'utilisateur
          loadPatients();
          loadReferenceFiles();
      } catch (error) {
        console.error('Auth check failed:', error);
        router.replace("/auth");
      }
    };

    checkAuth();
  }, []);

  // Vérifier l'accès une fois que l'authentification est chargée
  useEffect(() => {
    if (!loading && !accessLoading) {
      if (!hasAccess) {
        // Afficher la modal de paywall
        setShowPaywall(true);
      }
    }
  }, [loading, accessLoading, hasAccess]);

  useEffect(() => {

    // Écouter les changements d'état
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state change:', { event, user: !!session?.user });
        
        if (event === 'SIGNED_OUT' || !session?.user) {
          setUser(null);
          router.replace("/auth");
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          setUser(session.user);
          setLoading(false);
          
          // Charger les données immédiatement après avoir défini l'utilisateur
          loadPatients();
          loadReferenceFiles();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [router]);

  // Charger les patients quand l'utilisateur change
  useEffect(() => {
    if (user && !loading) {
      console.log('🔄 Utilisateur changé, rechargement des patients');
      loadPatients();
    }
  }, [user, loading]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      router.replace("/auth");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
      setSigningOut(false);
    }
  };

  const onSubmit = async (data: PatientForm) => {
    if (!user) return;

    setCreatingPatient(true);
    setSuccessMessage(null);

    try {
      const { error } = await supabase
        .from('patients')
        .insert({
          nom: data.nom,
          prenom: data.prenom,
          date_naissance: data.date_naissance,
          user_id: user.id,
        });

      if (error) {
        console.error('Erreur lors de la création du patient:', error);
        return;
      }

      setSuccessMessage("Dossier créé avec succès !");
      setShowModal(false);
      form.reset();
      loadPatients(); // Recharger la liste
      
      // Masquer le message de succès après 3 secondes
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Erreur lors de la création du patient:', error);
    } finally {
      setCreatingPatient(false);
    }
  };

  const handleViewPatient = (patientId: string) => {
    router.push(`/app/patient/${patientId}`);
  };

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    editForm.reset({
      nom: patient.nom,
      prenom: patient.prenom,
      date_naissance: patient.date_naissance,
    });
    setOpenMenuId(null);
  };

  const onEditSubmit = async (data: PatientForm) => {
    if (!user || !editingPatient) return;

    setUpdatingPatient(true);
    setSuccessMessage(null);

    try {
      const { error } = await supabase
        .from('patients')
        .update({
          nom: data.nom,
          prenom: data.prenom,
          date_naissance: data.date_naissance,
        })
        .eq('id', editingPatient.id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Erreur lors de la mise à jour:', error);
        return;
      }

      setSuccessMessage("Dossier modifié avec succès !");
      setEditingPatient(null);
      editForm.reset();
      loadPatients(); // Recharger la liste
      
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    } finally {
      setUpdatingPatient(false);
    }
  };

  const handleArchivePatient = (patient: Patient) => {
    setShowArchiveConfirm(patient);
    setOpenMenuId(null);
  };

  const confirmArchivePatient = async () => {
    if (!user || !showArchiveConfirm) return;
    
    try {
      console.log('Début archivage pour:', showArchiveConfirm.prenom, showArchiveConfirm.nom);
      console.log('Données à archiver:', {
        id: showArchiveConfirm.id,
        nom: showArchiveConfirm.nom,
        prenom: showArchiveConfirm.prenom,
        date_naissance: showArchiveConfirm.date_naissance,
        user_id: user.id,
        original_created_at: showArchiveConfirm.created_at
      });

      // Vérifier d'abord si la table patient_archives existe
      const { data: testData, error: testError } = await supabase
        .from('patient_archives')
        .select('count')
        .limit(1);

      if (testError) {
        console.error('Table patient_archives n\'existe pas:', testError);
        setSuccessMessage('Erreur: Table archives non créée. Veuillez exécuter le script SQL.');
        setTimeout(() => setSuccessMessage(null), 5000);
        return;
      }

      // Archiver le patient (déplacer vers table archives)
      const { data: insertData, error: insertError } = await supabase
        .from('patient_archives')
        .insert({
          id: showArchiveConfirm.id,
          nom: showArchiveConfirm.nom,
          prenom: showArchiveConfirm.prenom,
          date_naissance: showArchiveConfirm.date_naissance,
          user_id: user.id,
          archived_at: new Date().toISOString(),
          original_created_at: showArchiveConfirm.created_at
        })
        .select();

      if (insertError) {
        console.error('Erreur lors de l\'insertion dans les archives:', insertError);
        setSuccessMessage(`Erreur d'archivage: ${insertError.message}`);
        setTimeout(() => setSuccessMessage(null), 5000);
        return;
      }

      console.log('Insertion réussie:', insertData);

      // Supprimer de la table principale
      const { error: deleteError } = await supabase
        .from('patients')
        .delete()
        .eq('id', showArchiveConfirm.id);

      if (deleteError) {
        console.error('Erreur lors de la suppression:', deleteError);
        setSuccessMessage('Erreur lors de la suppression du dossier principal');
        setTimeout(() => setSuccessMessage(null), 5000);
        return;
      }

      setSuccessMessage(`${showArchiveConfirm.prenom} ${showArchiveConfirm.nom} archivé avec succès !`);
      loadPatients();
      setShowArchiveConfirm(null);
      
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Erreur générale lors de l\'archivage:', error);
      setSuccessMessage('Erreur inattendue lors de l\'archivage');
      setTimeout(() => setSuccessMessage(null), 5000);
    }
  };

  const handleDeletePatient = async (patientId: string) => {
    if (!user) return;
    
    setDeletingPatient(true);
    
    try {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', patientId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Erreur lors de la suppression:', error);
        return;
      }

      setSuccessMessage("Dossier supprimé avec succès !");
      loadPatients();
      setShowDeleteConfirm(null);
      
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    } finally {
      setDeletingPatient(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto mb-4 text-black" />
          <p className="text-gray-600">Chargement...</p>
        </div>
      </main>
    );
  }

  const handleFileUpload = async (files: FileList) => {
    if (!user) return;
    
    // Vérifier la limite de 10 fichiers
    if (referenceFiles.length + files.length > 10) {
      showAppModal('Limite atteinte', 'Vous ne pouvez pas avoir plus de 10 fichiers de référence.', 'warning');
      return;
    }
    
    setUploading(true);
    
    try {
      for (const file of Array.from(files)) {
        // Vérifier que c'est un PDF
        if (file.type !== 'application/pdf') {
          showAppModal('Format invalide', `Le fichier ${file.name} n'est pas un PDF.`, 'warning');
          continue;
        }
        
        // Vérifier la taille (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          showAppModal('Fichier trop volumineux', `Le fichier ${file.name} est trop volumineux (max 10MB).`, 'warning');
          continue;
        }
        
        // Créer le chemin avec l'ID utilisateur
        const filePath = `${user.id}/${Date.now()}-${file.name}`;
        
        // Upload vers Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('bilans-reference')
          .upload(filePath, file);
        
        if (uploadError) {
          console.error('Erreur upload:', uploadError);
          showAppModal('Erreur d\'upload', `Erreur lors de l'upload de ${file.name}`, 'error');
          continue;
        }
        
        // Enregistrer les métadonnées
        const { error: insertError } = await supabase
          .from('bilans_reference')
          .insert({
            user_id: user.id,
            file_name: file.name,
            file_path: uploadData.path,
            file_size: file.size
          });
        
        if (insertError) {
          console.error('Erreur métadonnées:', insertError);
          // Supprimer le fichier uploadé si erreur métadonnées
          await supabase.storage.from('bilans-reference').remove([filePath]);
          continue;
        }
      }
      
      // Recharger la liste des fichiers
      await loadReferenceFiles();
      setSuccessMessage('Fichiers uploadés avec succès !');
      
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      showAppModal('Erreur', 'Erreur lors de l\'upload des fichiers', 'error');
    } finally {
      setUploading(false);
    }
  };

  const deleteReferenceFile = async (fileId: string, filePath: string) => {
    if (!user) return;
    
    try {
      // Supprimer de Supabase Storage
      const { error: storageError } = await supabase.storage
        .from('bilans-reference')
        .remove([filePath]);
      
      if (storageError) {
        console.error('Erreur suppression storage:', storageError);
      }
      
      // Supprimer les métadonnées
      const { error: deleteError } = await supabase
        .from('bilans_reference')
        .delete()
        .eq('id', fileId)
        .eq('user_id', user.id);
      
      if (deleteError) {
        console.error('Erreur suppression métadonnées:', deleteError);
        return;
      }
      
      // Recharger la liste
      await loadReferenceFiles();
      setSuccessMessage('Fichier supprimé avec succès !');
      
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      showAppModal('Erreur', 'Erreur lors de la suppression du fichier', 'error');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  if (!user) {
    return null; // Redirection en cours
  }

         return (
           <main className="min-h-screen bg-gradient-to-br from-redakia-bg-primary to-blue-50">
             <div className="max-w-7xl mx-auto py-12 px-6 sm:px-8 lg:px-10">
               {/* En-tête professionnel */}
               <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6 mb-12">
                 <div className="space-y-4">
                   <h1 className="text-4xl font-bold text-redakia-text-primary">
                     Dossiers patients
                   </h1>
                   <div className="text-redakia-text-secondary flex items-center">
                     <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
                     <span>Connecté en tant que</span>
                     <span className="font-semibold text-redakia-primary ml-2">{user.email}</span>
                   </div>
                 </div>
                 <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 lg:flex-shrink-0">
                   {/* Actions principales - Bouton principal */}
                   <button
                     onClick={() => setShowModal(true)}
                     className="group bg-gradient-to-r from-redakia-primary to-blue-600 text-white px-6 py-3 rounded-xl font-bold text-base shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center space-x-2 justify-center w-full sm:w-auto"
                   >
                     <Plus className="h-4 w-4" />
                     <span>Nouveau dossier</span>
                   </button>
                   
                   {/* Actions secondaires - Groupe compact */}
                   <div className="flex items-center gap-2 flex-wrap">
                     {/* Boutons admin pour l'admin */}
                     {user?.email === 'alexandreterrasse.france@gmail.com' && (
                       <button
                         onClick={() => router.push("/app/admin")}
                         className="group bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center space-x-1 border border-gray-200 hover:bg-purple-50 hover:text-purple-700"
                         title="Administration"
                       >
                         <Settings className="h-4 w-4" />
                         <span className="hidden sm:inline text-sm">Admin</span>
                       </button>
                     )}
                     
                     {/* Bouton compte */}
                     <button
                       onClick={() => router.push("/app/account")}
                       className="group bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center space-x-1 border border-gray-200 hover:bg-blue-50 hover:text-blue-700"
                       title="Mon compte"
                     >
                       <UserIcon className="h-4 w-4" />
                       <span className="hidden sm:inline text-sm">Compte</span>
                     </button>
                     
                     {/* Bouton références */}
                     <button
                       onClick={() => setShowReferenceModal(true)}
                       className="group bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center space-x-1 border border-gray-200 hover:bg-green-50 hover:text-green-700"
                       title="Bilans de référence"
                     >
                       <Upload className="h-4 w-4" />
                       <span className="hidden sm:inline text-sm">Références</span>
                     </button>
                     
                     {/* Bouton archives */}
                     <button
                       onClick={() => router.push("/app/archives")}
                       className="group bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center space-x-1 border border-gray-200 hover:bg-orange-50 hover:text-orange-700"
                       title="Archives"
                     >
                       <Archive className="h-4 w-4" />
                       <span className="hidden sm:inline text-sm">Archives</span>
                     </button>
                   </div>
                 </div>
          </div>

               {/* Message de succès */}
               {successMessage && (
                 <div className="mb-6 bg-redakia-success-light border border-redakia-success rounded-xl p-4">
                   <p className="text-redakia-success font-medium">{successMessage}</p>
                 </div>
               )}

          {/* Liste des patients */}
          <div className="bg-white shadow rounded-lg">
            {patients.length === 0 ? (
              <div className="p-8 text-center">
                <UserIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun dossier pour le moment
                </h3>
                <p className="text-gray-500 mb-4">
                  Commencez par créer votre premier dossier patient.
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
                >
                  Créer un dossier
                </button>
              </div>
            ) : (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Dossiers patients ({patients.length})
                </h2>
                <div className="space-y-3">
                  {patients.map((patient) => (
                    <div key={patient.id} className="border border-redakia-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow bg-redakia-bg-secondary">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div className="flex-shrink-0">
                              <div className="h-10 w-10 bg-redakia-primary/10 rounded-lg flex items-center justify-center">
                                <UserIcon className="h-5 w-5 text-redakia-primary" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-redakia-text-primary text-lg">
                                {patient.prenom} {patient.nom}
                              </h3>
                              <div className="flex items-center gap-4 text-sm text-redakia-text-secondary mt-1">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  Né(e) le {new Date(patient.date_naissance).toLocaleDateString('fr-FR')}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  Créé le {new Date(patient.created_at).toLocaleDateString('fr-FR')}
                                </div>
                              </div>
                              <p className="text-sm text-redakia-primary font-medium mt-1">
                                Âge : {calculateAge(patient.date_naissance)}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-4">
                          <button
                            onClick={() => handleViewPatient(patient.id)}
                            className="redakia-button-primary text-sm"
                          >
                            Ouvrir
                          </button>
                          
                          {/* Menu trois points */}
                          <div className="relative menu-container">
                            <button
                              onClick={() => setOpenMenuId(openMenuId === patient.id ? null : patient.id)}
                              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                              <MoreVertical className="h-4 w-4 text-gray-500" />
                            </button>
                            
                            {/* Menu déroulant */}
                            {openMenuId === patient.id && (
                              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                                <button
                                  onClick={() => handleEditPatient(patient)}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                >
                                  <Edit className="h-4 w-4" />
                                  Modifier
                                </button>
                                <button
                                  onClick={() => handleArchivePatient(patient)}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                >
                                  <Archive className="h-4 w-4" />
                                  Archiver
                                </button>
                                <button
                                  onClick={() => setShowDeleteConfirm(patient.id)}
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Supprimer
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>


      {/* Modal de création de dossier */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-redakia-text-primary mb-6">
              Nouveau dossier patient
            </h2>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-redakia-text-primary mb-2">
                  Nom *
                </label>
                <input
                  {...form.register("nom")}
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300 placeholder-gray-400"
                  placeholder="Nom de famille"
                />
                {form.formState.errors.nom && (
                  <p className="text-red-600 text-sm mt-2 font-medium">
                    {form.formState.errors.nom.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-redakia-text-primary mb-2">
                  Prénom *
                </label>
                <input
                  {...form.register("prenom")}
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300 placeholder-gray-400"
                  placeholder="Prénom"
                />
                {form.formState.errors.prenom && (
                  <p className="text-red-600 text-sm mt-2 font-medium">
                    {form.formState.errors.prenom.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-redakia-text-primary mb-2">
                  Date de naissance *
                </label>
                <input
                  type="date"
                  {...form.register("date_naissance")}
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300"
                />
                {form.formState.errors.date_naissance && (
                  <p className="text-red-600 text-sm mt-2 font-medium">
                    {form.formState.errors.date_naissance.message}
                  </p>
                )}
                {form.watch("date_naissance") && (
                  <p className="text-sm text-gray-600 mt-2 font-medium">
                    Âge : {calculateAge(form.watch("date_naissance"))} ans
                  </p>
                )}
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="group flex-1 px-6 py-3 text-gray-700 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 hover:bg-gray-50"
                  disabled={creatingPatient}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={creatingPatient}
                  className="group flex-1 bg-gradient-to-r from-redakia-primary to-blue-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {creatingPatient ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" />
                      Création...
                    </>
                  ) : (
                    "Créer le dossier"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl max-w-md w-full p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-redakia-text-primary mb-6">
              Confirmer la suppression
            </h2>
            <p className="text-gray-600 mb-8">
              Êtes-vous sûr de vouloir supprimer ce dossier patient ? Cette action est irréversible.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="group flex-1 px-6 py-3 text-gray-700 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 hover:bg-gray-50"
                disabled={deletingPatient}
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeletePatient(showDeleteConfirm)}
                disabled={deletingPatient}
                className="group flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {deletingPatient ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4" />
                    Suppression...
                  </>
                ) : (
                  "Supprimer"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation d'archivage */}
      {showArchiveConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl max-w-md w-full p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-redakia-text-primary mb-6">
              Confirmer l'archivage
            </h2>
            <p className="text-gray-600 mb-8">
              Êtes-vous sûr de vouloir archiver le dossier de <strong>{showArchiveConfirm.prenom} {showArchiveConfirm.nom}</strong> ? 
              Le dossier sera déplacé vers les archives et ne sera plus visible dans la liste principale.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowArchiveConfirm(null)}
                className="group flex-1 px-6 py-3 text-gray-700 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={confirmArchivePatient}
                className="group flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Archive className="h-4 w-4" />
                Archiver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'édition */}
      {editingPatient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-white/20">
            <h2 className="text-2xl font-bold text-redakia-text-primary mb-6">
              Modifier le dossier
            </h2>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-redakia-text-primary mb-2">
                  Nom *
                </label>
                <input
                  {...editForm.register("nom")}
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300 placeholder-gray-400"
                  placeholder="Nom de famille"
                />
                {editForm.formState.errors.nom && (
                  <p className="text-red-600 text-sm mt-2 font-medium">
                    {editForm.formState.errors.nom.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-redakia-text-primary mb-2">
                  Prénom *
                </label>
                <input
                  {...editForm.register("prenom")}
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300 placeholder-gray-400"
                  placeholder="Prénom"
                />
                {editForm.formState.errors.prenom && (
                  <p className="text-red-600 text-sm mt-2 font-medium">
                    {editForm.formState.errors.prenom.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-redakia-text-primary mb-2">
                  Date de naissance *
                </label>
                <input
                  type="date"
                  {...editForm.register("date_naissance")}
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300"
                />
                {editForm.formState.errors.date_naissance && (
                  <p className="text-red-600 text-sm mt-2 font-medium">
                    {editForm.formState.errors.date_naissance.message}
                  </p>
                )}
                {editForm.watch("date_naissance") && (
                  <p className="text-sm text-gray-600 mt-2 font-medium">
                    Âge : {calculateAge(editForm.watch("date_naissance"))}
                  </p>
                )}
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setEditingPatient(null)}
                  className="group flex-1 px-6 py-3 text-gray-700 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 hover:bg-gray-50"
                  disabled={updatingPatient}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={updatingPatient}
                  className="group flex-1 bg-gradient-to-r from-redakia-primary to-blue-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {updatingPatient ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" />
                      Mise à jour...
                    </>
                  ) : (
                    "Mettre à jour"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal d'upload de bilans de référence */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Bilans de référence
                </h2>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <p className="text-gray-600 mb-6">
                Déposez vos anciens bilans pour que l'IA s'en inspire uniquement pour le style d'écriture. 
                Maximum 10 fichiers PDF (10MB chacun).
              </p>

              {/* Zone de drag & drop */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">
                  Glissez-déposez vos fichiers PDF ici
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  ou
                </p>
                <input
                  type="file"
                  multiple
                  accept=".pdf"
                  onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                  className="hidden"
                  id="file-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="file-upload"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md cursor-pointer inline-block"
                >
                  {uploading ? 'Upload en cours...' : 'Sélectionner des fichiers'}
                </label>
              </div>

              {/* Liste des fichiers */}
              {referenceFiles.length > 0 && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Fichiers de référence ({referenceFiles.length}/10)
                  </h3>
                  <div className="space-y-3">
                    {referenceFiles.map((file) => (
                      <div key={file.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-red-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{file.file_name}</p>
                            <p className="text-xs text-gray-500">
                              {(file.file_size / 1024 / 1024).toFixed(1)} MB • 
                              {new Date(file.uploaded_at).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteReferenceFile(file.id, file.file_path)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Supprimer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de visualisation des bilans de référence */}
      {showReferenceModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Bilans de référence
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    <Upload className="h-4 w-4 mr-2 inline" />
                    Ajouter des fichiers
                  </button>
                  <button
                    onClick={() => setShowReferenceModal(false)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Fermer
                  </button>
                </div>
              </div>
              
              {user && (
                <div className="max-h-96 overflow-y-auto">
                  <ReferencePDFViewer userId={user.id} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Paywall Modal */}
      <PaywallModal
        isOpen={showPaywall}
        onClose={() => {}} // Non fermable
        onSubscriptionSuccess={() => {
          setShowPaywall(false);
          window.location.reload(); // Recharger pour mettre à jour l'accès
        }}
        onTesterSuccess={() => {
          setShowPaywall(false);
          window.location.reload(); // Recharger pour mettre à jour l'accès
        }}
      />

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
