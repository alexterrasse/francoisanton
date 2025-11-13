"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/browser';
import { FileText, Eye, X, Trash2 } from 'lucide-react';
import PDFViewerModal from './PDFViewerModal';
import Modal from '@/components/Modal';
import UnifiedConfirmModal from '@/components/UnifiedConfirmModal';
import { useModal } from '@/hooks/useModal';

interface ReferencePDF {
  id: string;
  file_name: string;
  uploaded_at: string;
  file_path: string;
}

interface ReferencePDFViewerProps {
  userId: string;
}

export default function ReferencePDFViewer({ userId }: ReferencePDFViewerProps) {
  const [pdfs, setPdfs] = useState<ReferencePDF[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPdf, setSelectedPdf] = useState<ReferencePDF | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [showViewer, setShowViewer] = useState(false);
  const { modal, confirmModal, showModal, showConfirm, closeModal, closeConfirmModal } = useModal();

  useEffect(() => {
    loadReferencePDFs();
  }, [userId]);

  const loadReferencePDFs = async () => {
    try {
      setLoading(true);
      console.log('Chargement des PDF pour userId:', userId);
      
      // Vérifier que l'utilisateur est connecté
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('Utilisateur non connecté:', authError);
        setPdfs([]);
        return;
      }
      
      // Vérifier que la table existe et que l'utilisateur a des PDF
      console.log('Tentative de chargement des PDF pour userId:', userId);
      
      // Test de connexion à Supabase
      console.log('Test de connexion à la table bilans_reference...');
      const { data: testData, error: testError } = await supabase
        .from('bilans_reference')
        .select('count')
        .limit(1);
        
      console.log('Résultat du test de connexion:', { testData, testError });
        
      if (testError) {
        console.log('Table bilans_reference n\'existe pas ou erreur de connexion:', testError);
        console.log('Détails de l\'erreur de test:', {
          message: testError?.message,
          code: testError?.code,
          details: testError?.details
        });
        setPdfs([]);
        return;
      }
      
      const { data, error } = await supabase
        .from('bilans_reference')
        .select('id, file_name, uploaded_at, file_path')
        .eq('user_id', userId)
        .order('uploaded_at', { ascending: false });

      console.log('Résultat de la requête Supabase:', { data, error, userId });

      if (error && Object.keys(error).length > 0) {
        console.error('Erreur Supabase lors du chargement des PDF:');
        console.error('- Error object:', error);
        console.error('- Error type:', typeof error);
        console.error('- Error keys:', Object.keys(error));
        console.error('- Error message:', error?.message);
        console.error('- Error code:', error?.code);
        console.error('- Error details:', error?.details);
        
        // Si la table n'existe pas, on affiche un message informatif
        if (error?.code === 'PGRST116' || error?.message?.includes('relation') || error?.message?.includes('does not exist')) {
          console.log('Table bilans_reference n\'existe pas encore. Création nécessaire.');
        }
        
        setPdfs([]);
        return;
      } else if (error && Object.keys(error).length === 0) {
        console.log('Erreur vide détectée - possible problème de connexion Supabase');
        setPdfs([]);
        return;
      }

      console.log('PDF chargés avec succès:', data);
      setPdfs(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des PDF:', error);
      console.error('Type d\'erreur:', typeof error);
      console.error('Erreur complète:', JSON.stringify(error, null, 2));
      setPdfs([]);
    } finally {
      setLoading(false);
    }
  };

  const openPDF = async (pdf: ReferencePDF) => {
    try {
      setSelectedPdf(pdf);
      
      console.log('🔍 Ouverture du PDF:', pdf.file_name);
      console.log('📁 Chemin du fichier:', pdf.file_path);
      
      // Récupérer l'URL signée du PDF depuis Supabase Storage
      const { data, error } = await supabase.storage
        .from('bilans-reference')
        .createSignedUrl(pdf.file_path, 3600); // URL valide 1 heure

      if (error) {
        console.error('❌ Erreur lors de la récupération du PDF:', error);
        console.error('Détails de l\'erreur:', error.message);
        return;
      }

      console.log('✅ URL signée générée:', data.signedUrl);
      
      // Vérifier que l'URL est valide
      if (!data.signedUrl || data.signedUrl.trim() === '') {
        console.error('❌ URL signée vide ou invalide');
        return;
      }
      
      // Tester l'URL avant de l'utiliser
      try {
        const response = await fetch(data.signedUrl, { method: 'HEAD' });
        if (!response.ok) {
          console.error('❌ URL signée non accessible:', response.status, response.statusText);
          return;
        }
        console.log('✅ URL signée validée');
      } catch (fetchError) {
        console.error('❌ Erreur lors de la validation de l\'URL:', fetchError);
        return;
      }
      
      setPdfUrl(data.signedUrl);
      setShowViewer(true);
    } catch (error) {
      console.error('❌ Erreur lors de l\'ouverture du PDF:', error);
    }
  };

  const closeViewer = () => {
    setShowViewer(false);
    setSelectedPdf(null);
    setPdfUrl(null);
  };

  const deletePDF = async (pdfId: string, fileName: string) => {
    showConfirm(
      'Supprimer le PDF',
      `Êtes-vous sûr de vouloir supprimer "${fileName}" ? Cette action est irréversible.`,
      () => confirmDeletePDF(pdfId, fileName),
      'error'
    );
  };

  const confirmDeletePDF = async (pdfId: string, fileName: string) => {

    try {
      console.log('🗑️ Suppression du PDF:', fileName);
      
      // Supprimer le fichier du storage Supabase
      const { error: storageError } = await supabase.storage
        .from('bilans-reference')
        .remove([pdfs.find(p => p.id === pdfId)?.file_path || '']);

      if (storageError) {
        console.error('❌ Erreur lors de la suppression du fichier:', storageError);
        showModal('Erreur', 'Erreur lors de la suppression du fichier', 'error');
        return;
      }

      // Supprimer l'entrée de la base de données
      const { error: dbError } = await supabase
        .from('bilans_reference')
        .delete()
        .eq('id', pdfId)
        .eq('user_id', userId);

      if (dbError) {
        console.error('❌ Erreur lors de la suppression de l\'entrée:', dbError);
        showModal('Erreur', 'Erreur lors de la suppression de l\'entrée', 'error');
        return;
      }

      console.log('✅ PDF supprimé avec succès');
      
      // Recharger la liste des PDF
      loadReferencePDFs();
      
    } catch (error) {
      console.error('❌ Erreur lors de la suppression:', error);
      showModal('Erreur', 'Erreur lors de la suppression du PDF', 'error');
    }
  };

  const deleteAllPDFs = async () => {
    showConfirm(
      'Supprimer tous les PDF',
      `Êtes-vous sûr de vouloir supprimer TOUS les bilans de référence (${pdfs.length} fichiers) ? Cette action est irréversible.`,
      () => confirmDeleteAllPDFs(),
      'error'
    );
  };

  const confirmDeleteAllPDFs = async () => {
    try {
      console.log('🗑️ Suppression de tous les PDF...');
      
      // Récupérer tous les chemins de fichiers
      const filePaths = pdfs.map(pdf => pdf.file_path);
      
      if (filePaths.length === 0) {
        console.log('Aucun fichier à supprimer');
        return;
      }

      // Supprimer tous les fichiers du storage Supabase
      const { error: storageError } = await supabase.storage
        .from('bilans-reference')
        .remove(filePaths);

      if (storageError) {
        console.error('❌ Erreur lors de la suppression des fichiers:', storageError);
        showModal('Erreur', 'Erreur lors de la suppression des fichiers', 'error');
        return;
      }

      // Supprimer toutes les entrées de la base de données
      const { error: dbError } = await supabase
        .from('bilans_reference')
        .delete()
        .eq('user_id', userId);

      if (dbError) {
        console.error('❌ Erreur lors de la suppression des entrées:', dbError);
        showModal('Erreur', 'Erreur lors de la suppression des entrées', 'error');
        return;
      }

      console.log('✅ Tous les PDF supprimés avec succès');
      
      // Recharger la liste des PDF
      loadReferencePDFs();
      
    } catch (error) {
      console.error('❌ Erreur lors de la suppression de tous les PDF:', error);
      showModal('Erreur', 'Erreur lors de la suppression de tous les PDF', 'error');
    }
  };

  if (loading) {
    return (
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Chargement des bilans de référence...</span>
        </div>
      </div>
    );
  }

  if (pdfs.length === 0) {
    return (
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Aucun bilan de référence</h3>
          <p className="text-gray-500">Vous n'avez pas encore uploadé de bilans de référence.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Liste des PDF */}
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Bilans de référence</h3>
          {pdfs.length > 0 && (
                  <button
                    onClick={() => deleteAllPDFs()}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-sm font-medium transition-colors"
            >
              🗑️ Supprimer tout
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pdfs.map((pdf) => (
            <div
              key={pdf.id}
              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <FileText className="h-8 w-8 text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {pdf.file_name}
                  </h4>
                  <p className="text-xs text-gray-400 mt-2">
                    Ajouté le {new Date(pdf.uploaded_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openPDF(pdf);
                    }}
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Voir le PDF"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePDF(pdf.id, pdf.file_name);
                    }}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Supprimer le PDF"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      <PDFViewerModal
        isOpen={showViewer}
        onClose={closeViewer}
        pdfUrl={pdfUrl}
        pdfName={selectedPdf?.file_name || ''}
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
      
      <UnifiedConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
      />
    </>
  );
}
