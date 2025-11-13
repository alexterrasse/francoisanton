"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, LogOut, Plus, User as UserIcon, Calendar, Clock, MoreVertical, Edit, Archive, Trash2, Upload, FileText, X, FolderOpen, AlertTriangle } from "lucide-react";
import UnifiedModal from '@/components/UnifiedModal';
import UnifiedConfirmModal from '@/components/UnifiedConfirmModal';
import PaywallModal from '@/components/PaywallModal';
import { useAccess } from '@/hooks/useAccess';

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
  const [signingOut, setSigningOut] = useState(false);
  // Par défaut, on affiche le paywall jusqu'à ce que l'accès soit confirmé
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [hasAccess, setHasAccess] = useState(false); // Par défaut, pas d'accès
  const isCheckingAccessRef = useRef(false); // Protection contre les appels multiples (useRef pour éviter les re-renders)
  const hasCheckedAccessRef = useRef(false); // Flag pour savoir si on a déjà vérifié l'accès une fois
  
  // Vérifier l'accès (testeur ou abonnement Stripe) - utilisé comme backup
  const accessStatus = useAccess();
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
  
  // États pour l'upload de bilans de référence
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [referenceFiles, setReferenceFiles] = useState<any[]>([]);
  const [dragActive, setDragActive] = useState(false);
  
  // États pour l'option texte
  const [showTextReferenceModal, setShowTextReferenceModal] = useState(false);
  const [referenceText, setReferenceText] = useState('');
  const [savingText, setSavingText] = useState(false);
  const [referenceProtocolType, setReferenceProtocolType] = useState<'WISC' | 'WAIS'>('WISC');
  const protocolTypeLabels = {
    WISC: 'WISC-V',
    WAIS: 'WAIS-IV',
  } as const;
  const resolveProtocolTypeLabel = (value?: string | null) => {
    const key = (value || 'WISC').toUpperCase();
    if (key === 'WAIS') {
      return protocolTypeLabels.WAIS;
    }
    return protocolTypeLabels.WISC;
  };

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

  // Charger les patients - mémorisé avec useCallback
  const loadPatients = useCallback(async (targetUserId?: string) => {
    const effectiveUserId = targetUserId ?? user?.id;
    if (!effectiveUserId) return;
    
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', effectiveUserId)
        .order('prenom', { ascending: true }); // Tri alphabétique par prénom

      if (error) {
        console.error('Erreur lors du chargement des patients:', error);
        return;
      }

      setPatients(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des patients:', error);
    }
  }, [user]);

  // Fonctions pour l'upload de bilans de référence - mémorisé avec useCallback
  const loadReferenceFiles = useCallback(async (targetUserId?: string) => {
    const effectiveUserId = targetUserId ?? user?.id;
    if (!effectiveUserId) return;
    
    try {
      const { data, error } = await supabase
        .from('bilans_reference')
        .select('*')
        .eq('user_id', effectiveUserId)
        .order('uploaded_at', { ascending: false });
      
      if (error) {
        console.error('Erreur lors du chargement des fichiers:', error);
        return;
      }
      
      setReferenceFiles(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des fichiers:', error);
    }
  }, [user]);

  // Fonction pour vérifier l'accès (réutilisable) - mémorisée avec useCallback
  const checkUserAccess = useCallback(async (userId: string, forceCheck: boolean = false) => {
    // Protection contre les appels multiples simultanés
    if (isCheckingAccessRef.current) {
      console.log('⏸️ Vérification déjà en cours, ignorée');
      return;
    }
    
    // Si on a déjà vérifié l'accès et qu'on ne force pas, ne pas revérifier
    if (!forceCheck && hasCheckedAccessRef.current) {
      console.log('⏸️ Accès déjà vérifié, ignoré (utiliser forceCheck=true pour forcer)');
      return;
    }
    
    console.log('🔍 Vérification accès pour user:', userId, 'forceCheck:', forceCheck);
    isCheckingAccessRef.current = true;
    setCheckingAccess(true);
    setHasAccess(false);
    
    try {
      // Attendre un peu si on vient du callback pour laisser la session se stabiliser
      if (forceCheck) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('is_tester, tester_expires_at, subscription_status')
        .eq('id', userId)
        .maybeSingle();
      
      console.log('🔍 Vérification accès dans checkUserAccess:', { userData, userError });
      
      if (userError) {
        console.error('❌ Erreur lors de la vérification:', userError);
        // En cas d'erreur, afficher le paywall par sécurité
        setHasAccess(false);
        setCheckingAccess(false);
        isCheckingAccessRef.current = false;
        hasCheckedAccessRef.current = true;
        return;
      }
      
      if (!userData) {
        // Nouveau compte = pas d'accès = afficher le paywall
        console.log('✅ Nouveau compte détecté - pas d\'entrée dans users - PAYWALL AFFICHÉ');
        setHasAccess(false);
        setCheckingAccess(false);
        isCheckingAccessRef.current = false;
        hasCheckedAccessRef.current = true;
        return;
      }
      
      // Utilisateur existe dans la table users - vérifier l'accès
      // Vérifier si testeur valide
      const isTesterValid = userData.is_tester && 
        (!userData.tester_expires_at || new Date(userData.tester_expires_at) > new Date());
      
      // Vérifier si abonnement Stripe actif
      const hasStripeSubscription = userData.subscription_status === 'active';
      
      const userHasAccess = isTesterValid || hasStripeSubscription;
      
      console.log('🔍 Accès vérifié:', {
        isTesterValid,
        hasStripeSubscription,
        userHasAccess
      });
      
      setHasAccess(userHasAccess);
      setCheckingAccess(false);
      isCheckingAccessRef.current = false;
      hasCheckedAccessRef.current = true; // Marquer qu'on a vérifié
      
      // Si l'utilisateur a accès, charger les données
      if (userHasAccess) {
        loadPatients(userId);
        loadReferenceFiles(userId);
      }
    } catch (error) {
      console.error('Erreur vérification accès:', error);
      setHasAccess(false);
      setCheckingAccess(false);
      isCheckingAccessRef.current = false;
      hasCheckedAccessRef.current = true;
    }
  }, [loadPatients, loadReferenceFiles]); // Retirer hasAccess des dépendances pour éviter les boucles

  useEffect(() => {
    // Ne vérifier qu'une seule fois au montage du composant
    if (hasCheckedAccessRef.current) {
      console.log('⏸️ Accès déjà vérifié, ignoré dans useEffect');
      return;
    }
    
    // Vérifier l'état de connexion
    const checkAuth = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        // Ignorer les erreurs de refresh token expiré (normal si session expirée)
        if (error.message?.includes('Refresh Token') || error.message?.includes('refresh_token')) {
          // Session expirée, rediriger vers la page d'auth
          router.replace("/auth");
          setLoading(false);
          return;
        }
        console.error('Erreur de session:', error);
        router.replace("/auth");
        setLoading(false);
        return;
      }
      
      setUser(user);
      setLoading(false);
      
      if (!user) {
        router.replace("/auth");
      } else {
        // Vérifier si on vient du callback de vérification d'email
        const searchParams = new URLSearchParams(window.location.search);
        const verified = searchParams.get('verified');
        
        if (verified === 'true') {
          console.log('✅ Arrivée depuis le callback de vérification d\'email - vérification forcée');
          // Nettoyer l'URL
          router.replace('/app');
          // Forcer la vérification avec un délai pour laisser la session se stabiliser
          checkUserAccess(user.id, true);
        } else {
          // Vérification normale (une seule fois)
          checkUserAccess(user.id, false);
        }
      }
    };
    
    checkAuth();

    // Écouter les changements d'état - seulement pour SIGNED_IN et SIGNED_OUT
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔍 Auth state change:', event, session?.user?.id);
        
        // Ignorer les erreurs de refresh token dans les événements d'auth
        if (event === 'SIGNED_OUT' || !session?.user) {
          // Réinitialiser le flag si l'utilisateur se déconnecte
          hasCheckedAccessRef.current = false;
          router.replace("/auth");
          return;
        }
        
        // Ne vérifier l'accès que lors de la première connexion (SIGNED_IN)
        // Ignorer TOKEN_REFRESHED pour éviter les boucles infinies
        if (session?.user && event === 'SIGNED_IN' && !hasCheckedAccessRef.current) {
          setUser(session.user);
          setLoading(false);
          // Vérifier l'accès après connexion (une seule fois)
          console.log('🔍 Vérification accès après SIGNED_IN');
          checkUserAccess(session.user.id, false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []); // Dépendances vides - ne s'exécute qu'une fois au montage

  // Callback pour forcer une nouvelle vérification après activation du code testeur
  const handleAccessGranted = useCallback(async () => {
    console.log('✅ Accès accordé - forcer une nouvelle vérification');
    // Réinitialiser le flag pour forcer une nouvelle vérification
    hasCheckedAccessRef.current = false;
    isCheckingAccessRef.current = false;
    if (user) {
      // Forcer une nouvelle vérification
      await checkUserAccess(user.id, true);
    }
  }, [user, checkUserAccess]);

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
      loadPatients(user.id); // Recharger la liste
      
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
      loadPatients(user.id); // Recharger la liste
      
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
      loadPatients(user.id);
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

  // Afficher le chargement si l'utilisateur n'est pas encore chargé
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

  // Afficher le paywall uniquement une fois la vérification terminée
  const showPaywall = !checkingAccess && !hasAccess;
  const showContent = !checkingAccess && hasAccess;
  
  // Debug: afficher l'état d'accès
  console.log('🔍 État d\'accès DASHBOARD:', {
    checkingAccess,
    hasAccess,
    accessStatusHasAccess: accessStatus.hasAccess,
    accessStatusLoading: accessStatus.loading,
    showPaywall,
    user: user?.email,
    userId: user?.id
  });
  
  // FORCER l'affichage du paywall pour debug
  console.log('🔍 PAYWALL DEVRAIT S\'AFFICHER:', showPaywall);

  const handleFileUpload = async (files: FileList) => {
    if (!user) return;
    
    // Vérifier la limite de 10 fichiers
    if (referenceFiles.length + files.length > 10) {
      alert('Vous ne pouvez pas avoir plus de 10 fichiers de référence.');
      return;
    }
    
    setUploading(true);
    
    try {
      for (const file of Array.from(files)) {
        // Vérifier que c'est un PDF
        if (file.type !== 'application/pdf') {
          alert(`Le fichier ${file.name} n'est pas un PDF.`);
          continue;
        }
        
        // Vérifier la taille (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          alert(`Le fichier ${file.name} est trop volumineux (max 10MB).`);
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
          alert(`Erreur lors de l'upload de ${file.name}`);
          continue;
        }
        
        // Enregistrer les métadonnées
        const { error: insertError } = await supabase
          .from('bilans_reference')
          .insert({
            user_id: user.id,
            file_name: file.name,
            file_path: uploadData.path,
            file_size: file.size,
            protocol_type: referenceProtocolType,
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
      alert('Erreur lors de l\'upload des fichiers');
    } finally {
      setUploading(false);
    }
  };

  // Sauvegarder du texte de référence
  const saveReferenceText = async () => {
    if (!user || !referenceText.trim()) return;

    setSavingText(true);
    
    try {
      const { error } = await supabase
        .from('bilans_reference')
        .insert({
          user_id: user.id,
          file_name: 'Texte de référence',
          file_path: null, // Pas de fichier, juste du texte
          file_size: referenceText.length,
          content: referenceText.trim(),
          protocol_type: referenceProtocolType,
        });

      if (error) {
        console.error('Erreur sauvegarde texte:', error);
        alert('Erreur lors de la sauvegarde du texte');
        return;
      }

      await loadReferenceFiles();
      setReferenceText('');
      setShowTextReferenceModal(false);
      alert('Texte de référence sauvegardé avec succès !');
    } catch (error) {
      console.error('Erreur générale:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSavingText(false);
    }
  };

  const deleteReferenceFile = async (fileId: string, filePath?: string | null) => {
    if (!user) return;
    
    try {
      // Supprimer de Supabase Storage
      if (filePath) {
        const { error: storageError } = await supabase.storage
          .from('bilans-reference')
          .remove([filePath]);
        
        if (storageError) {
          console.error('Erreur suppression storage:', storageError);
        }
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
      alert('Erreur lors de la suppression du fichier');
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
           <main className="min-h-screen bg-redakia-bg-primary">
             {/* Afficher un écran d'attente pendant la vérification d'accès */}
             {checkingAccess && (
               <div className="min-h-screen flex items-center justify-center">
                 <div className="text-center space-y-3">
                   <Loader2 className="animate-spin h-8 w-8 mx-auto text-black" />
                   <p className="text-redakia-text-secondary">Vérification de l’accès…</p>
                 </div>
               </div>
             )}

             {/* Masquer le contenu si l'accès n'est pas accordé */}
             {showContent && (
             <>
             <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
               {/* En-tête professionnel */}
               <div className="flex justify-between items-center mb-10">
                 <div className="space-y-2">
                   <h1 className="text-3xl font-bold text-redakia-text-primary">
                Dossiers patients
              </h1>
                   <div className="text-redakia-text-secondary flex items-center">
                     <div className="w-2 h-2 bg-redakia-success rounded-full mr-2"></div>
                     Connecté en tant que <span className="font-medium text-redakia-primary ml-1">{user.email}</span>
            </div>
                 </div>
                 <div className="flex items-center gap-3">
              <button
                onClick={() => setShowUploadModal(true)}
                     className="redakia-button-secondary"
              >
                     <Upload className="h-4 w-4 mr-2" />
                Bilans de référence
              </button>
              <button
                onClick={() => router.push("/app/archives")}
                     className="redakia-button-secondary"
              >
                     <Archive className="h-4 w-4 mr-2" />
                Archives
              </button>
              <button
                onClick={() => setShowModal(true)}
                     className="redakia-button-primary"
              >
                     <Plus className="h-4 w-4 mr-2" />
                Nouveau dossier
            </button>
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
      <UnifiedModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nouveau dossier patient"
        size="md"
      >
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom *
                </label>
                <input
                  {...form.register("nom")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
                  placeholder="Nom de famille"
                />
                {form.formState.errors.nom && (
              <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.nom.message}
                  </p>
                )}
              </div>

              <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prénom *
                </label>
                <input
                  {...form.register("prenom")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
                  placeholder="Prénom"
                />
                {form.formState.errors.prenom && (
              <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.prenom.message}
                  </p>
                )}
              </div>

              <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de naissance *
                </label>
                <input
                  type="date"
                  {...form.register("date_naissance")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
                />
                {form.formState.errors.date_naissance && (
              <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.date_naissance.message}
                  </p>
                )}
                {form.watch("date_naissance") && (
                  <p className="text-sm text-gray-600 mt-1">
                    Âge : {calculateAge(form.watch("date_naissance"))} ans
                  </p>
                )}
              </div>

          <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
              className="flex-1 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105"
                  disabled={creatingPatient}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={creatingPatient}
              className="flex-1 bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {creatingPatient ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" />
                      Création en cours...
                    </>
                  ) : (
                    "Créer le dossier"
                  )}
                </button>
            </div>
            </form>
      </UnifiedModal>

      {/* Modal de confirmation de suppression */}
      <UnifiedConfirmModal
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        onConfirm={() => handleDeletePatient(showDeleteConfirm!)}
        title="Confirmer la suppression"
        message="Êtes-vous sûr de vouloir supprimer ce dossier patient ? Cette action est irréversible."
        type="error"
        confirmText="Supprimer"
        cancelText="Annuler"
        isLoading={deletingPatient}
      />

      {/* Modal de confirmation d'archivage */}
      <UnifiedConfirmModal
        isOpen={!!showArchiveConfirm}
        onClose={() => setShowArchiveConfirm(null)}
        onConfirm={confirmArchivePatient}
        title="Confirmer l'archivage"
        message={`Êtes-vous sûr de vouloir archiver le dossier de ${showArchiveConfirm?.prenom} ${showArchiveConfirm?.nom} ? Le dossier sera déplacé vers les archives et ne sera plus visible dans la liste principale.`}
        type="warning"
        confirmText="Archiver"
        cancelText="Annuler"
      />

      {/* Modal d'édition */}
      <UnifiedModal
        isOpen={!!editingPatient}
        onClose={() => setEditingPatient(null)}
        title="Modifier le dossier"
        size="md"
      >
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom *
                </label>
                <input
                  {...editForm.register("nom")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
                  placeholder="Nom de famille"
                />
                {editForm.formState.errors.nom && (
              <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.nom.message}
                  </p>
                )}
              </div>

              <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prénom *
                </label>
                <input
                  {...editForm.register("prenom")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
                  placeholder="Prénom"
                />
                {editForm.formState.errors.prenom && (
              <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.prenom.message}
                  </p>
                )}
              </div>

              <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de naissance *
                </label>
                <input
                  type="date"
                  {...editForm.register("date_naissance")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
                />
                {editForm.formState.errors.date_naissance && (
              <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.date_naissance.message}
                  </p>
                )}
                {editForm.watch("date_naissance") && (
                  <p className="text-sm text-gray-600 mt-1">
                    Âge : {calculateAge(editForm.watch("date_naissance"))}
                  </p>
                )}
              </div>

          <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setEditingPatient(null)}
              className="flex-1 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105"
                  disabled={updatingPatient}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={updatingPatient}
              className="flex-1 bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
      </UnifiedModal>

      {/* Modal d'upload de bilans de référence */}
      <UnifiedModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Bilans de référence"
        size="xl"
      >
        {/* Message d'avertissement sur les données de santé */}
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6 rounded-r-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-800 mb-1">
                Avertissement important
              </p>
              <p className="text-sm text-amber-700">
                Redakia n'est pas habilité pour les données de santé. Il est de la <strong>responsabilité du professionnel</strong> d'anonymiser les bilans avant de les déposer (suppression des noms, prénoms, dates de naissance et toute information permettant l'identification des patients).
              </p>
            </div>
          </div>
              </div>
              
              <p className="text-gray-600 mb-6">
                Déposez vos anciens bilans pour que l'IA s'en inspire uniquement pour le style d'écriture. 
          Maximum 10 fichiers PDF (10MB chacun) ou ajoutez du texte directement.
        </p>

        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-2">Type de bilan à associer</p>
          <div className="flex items-center gap-2">
            {(['WISC', 'WAIS'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setReferenceProtocolType(type)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  referenceProtocolType === type
                    ? 'bg-gradient-to-r from-redakia-primary to-blue-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {protocolTypeLabels[type]}
              </button>
            ))}
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setShowTextReferenceModal(true)}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            Ajouter du texte
          </button>
        </div>

              {/* Zone de drag & drop */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 ${
                  dragActive 
              ? 'border-redakia-primary bg-redakia-primary/5' 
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
            className="bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-4 py-2 rounded-lg cursor-pointer inline-block font-medium transition-all duration-200 hover:scale-105"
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
                            <span className="inline-flex items-center px-2 py-1 mt-1 rounded-full text-[11px] font-semibold bg-redakia-primary/10 text-redakia-primary-dark">
                              {resolveProtocolTypeLabel(file.protocol_type)}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteReferenceFile(file.id, file.file_path)}
                    className="text-red-600 hover:text-red-800 p-1 rounded-lg hover:bg-red-50 transition-colors"
                          title="Supprimer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
      </UnifiedModal>

      {/* Modal d'ajout de texte de référence */}
      <UnifiedModal
        isOpen={showTextReferenceModal}
        onClose={() => setShowTextReferenceModal(false)}
        title="Ajouter du texte de référence"
        size="lg"
      >
        <div className="space-y-4">
          {/* Message d'avertissement sur les données de santé */}
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-amber-800 mb-1">
                  Avertissement important
                </p>
                <p className="text-sm text-amber-700">
                  Redakia n'est pas habilité pour les données de santé. Il est de la <strong>responsabilité du professionnel</strong> d'anonymiser les bilans avant de les déposer (suppression des noms, prénoms, dates de naissance et toute information permettant l'identification des patients).
                </p>
            </div>
          </div>
        </div>

          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Type de bilan à associer</p>
            <div className="flex items-center gap-2">
              {(['WISC', 'WAIS'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setReferenceProtocolType(type)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    referenceProtocolType === type
                      ? 'bg-gradient-to-r from-redakia-primary to-blue-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {protocolTypeLabels[type]}
                </button>
              ))}
            </div>
          </div>

          <p className="text-gray-600 text-sm">
            Collez ici le contenu d'un bilan de référence pour que l'IA s'en inspire pour le style d'écriture.
          </p>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contenu du bilan de référence
            </label>
            <textarea
              value={referenceText}
              onChange={(e) => setReferenceText(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-redakia-primary focus:border-transparent transition-all duration-200"
              rows={12}
              placeholder="Collez ici le contenu d'un bilan de référence..."
            />
          </div>
          
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setShowTextReferenceModal(false)}
              className="flex-1 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105"
            >
              Annuler
            </button>
            <button
              onClick={saveReferenceText}
              disabled={savingText || !referenceText.trim()}
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {savingText ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4" />
                  Sauvegarde...
                </>
              ) : (
                'Sauvegarder'
              )}
            </button>
          </div>
        </div>
      </UnifiedModal>

             </>
             )}

      {/* Paywall Modal - Affiche si l'utilisateur n'a pas accès */}
      <PaywallModal
        isOpen={showPaywall}
        onAccessGranted={handleAccessGranted}
      />
      
    </main>
  );
}
