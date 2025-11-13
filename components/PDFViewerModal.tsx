"use client";

import { useState, useEffect } from 'react';
import { FileText, Download, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';

interface PDFViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string | null;
  pdfName: string;
}

export default function PDFViewerModal({ isOpen, onClose, pdfUrl, pdfName }: PDFViewerModalProps) {
  const [Document, setDocument] = useState<any>(null);
  const [Page, setPage] = useState<any>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [loading, setLoading] = useState(false);
  const [pdfVersion, setPdfVersion] = useState<string>('5.4.296');

  useEffect(() => {
    if (isOpen && !Document) {
      setLoading(true);
      import('react-pdf').then((module) => {
        setDocument(() => module.Document);
        setPage(() => module.Page);
        
        // Configuration de PDF.js avec worker local stable
        const pdfjs = module.pdfjs;
        console.log('📦 Version PDF.js détectée:', pdfjs.version);
        
        // Forcer l'utilisation d'une version stable compatible
        const stableVersion = '3.11.174';
        setPdfVersion(stableVersion);
        
        // Utiliser le worker local pour éviter les problèmes de CDN
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
        console.log('✅ Worker PDF.js configuré avec worker local');
        
        // Fallback en cas d'échec du worker local
        const originalWorkerSrc = pdfjs.GlobalWorkerOptions.workerSrc;
        setTimeout(() => {
          if (pdfjs.GlobalWorkerOptions.workerSrc === originalWorkerSrc) {
            console.warn('⚠️ Worker local échoué, utilisation du fallback CDN');
            pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${stableVersion}/pdf.worker.min.js`;
          }
        }, 2000);
        
        setLoading(false);
      }).catch((error) => {
        console.error('Erreur lors du chargement de react-pdf:', error);
        setLoading(false);
      });
    }
  }, [isOpen, Document]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const goToPrevPage = () => {
    setPageNumber(prev => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber(prev => Math.min(prev + 1, numPages));
  };

  const zoomIn = () => {
    setScale(prev => Math.min(prev + 0.2, 3.0));
  };

  const zoomOut = () => {
    setScale(prev => Math.max(prev - 0.2, 0.5));
  };

  const downloadPDF = async () => {
    if (!pdfUrl) return;
    
    try {
      const response = await fetch(pdfUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pdfName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4 animate-in fade-in duration-200">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col border border-white/20 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <FileText className="h-6 w-6 text-red-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {pdfName}
              </h3>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={downloadPDF}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="Télécharger"
            >
              <Download className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-2">
            <button
              onClick={goToPrevPage}
              disabled={pageNumber <= 1}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="text-sm text-gray-600">
              Page {pageNumber} sur {numPages}
            </span>
            <button
              onClick={goToNextPage}
              disabled={pageNumber >= numPages}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={zoomOut}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
              title="Zoom arrière"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <span className="text-sm text-gray-600 min-w-[60px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
              title="Zoom avant"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex-1 overflow-auto p-4 bg-gray-100">
          <div className="flex justify-center">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Chargement du visualiseur PDF...</p>
                </div>
              </div>
            ) : Document && Page && pdfUrl ? (
              <Document
                file={pdfUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={(error: any) => {
                  console.error('❌ Erreur lors du chargement du PDF:', error);
                  console.error('📄 URL du PDF:', pdfUrl);
                  console.error('🔍 Type d\'erreur:', error.name, error.message);
                }}
                options={{
                  cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfVersion}/cmaps/`,
                  cMapPacked: true,
                }}
                className="shadow-lg"
              >
                <Page
                  pageNumber={pageNumber}
                  scale={scale}
                  className="border border-gray-300"
                  onLoadError={(error: any) => {
                    console.error('Erreur lors du chargement de la page:', error);
                  }}
                />
              </Document>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Erreur lors du chargement du PDF</p>
                  <p className="text-sm text-gray-500 mt-2">Vérifiez que le fichier est accessible</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
