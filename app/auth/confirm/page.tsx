"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { Loader2, CheckCircle, XCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import Logo from "@/components/Logo";

function ConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEmailConfirmation = async () => {
      try {
        // Attendre un peu pour que la session soit disponible
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Erreur de session:', error);
          setStatus('error');
          setMessage('Erreur lors de la vérification de votre email. Veuillez réessayer.');
          return;
        }

        if (data.session) {
          setStatus('success');
          setMessage('Votre email a été confirmé avec succès !');
          
          // Rediriger vers l'app après 2 secondes
          setTimeout(() => {
            router.push('/app');
          }, 2000);
        } else {
          // Essayer de récupérer la session depuis l'URL
          const { data: urlData, error: urlError } = await supabase.auth.getUser();
          
          if (urlData.user && !urlError) {
            setStatus('success');
            setMessage('Votre email a été confirmé avec succès !');
            setTimeout(() => {
              router.push('/app');
            }, 2000);
          } else {
            setStatus('error');
            setMessage('Aucune session active trouvée. Veuillez vous reconnecter.');
          }
        }
      } catch (error) {
        console.error('Erreur lors de la confirmation:', error);
        setStatus('error');
        setMessage('Une erreur inattendue s\'est produite.');
      }
    };

    handleEmailConfirmation();
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-redakia-bg-primary to-blue-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-10 text-center">
          <div className="mb-8">
            <Logo variant="full" size="lg" className="justify-center mb-6" />
            <h1 className="text-2xl font-bold text-redakia-text-primary mb-2">
              Confirmation d'email
            </h1>
            <p className="text-redakia-text-secondary">
              Vérification de votre adresse email en cours...
            </p>
          </div>

          {status === 'loading' && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
              </div>
              <p className="text-gray-600">Veuillez patienter...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-green-800 mb-2">
                  Email confirmé !
                </h2>
                <p className="text-green-700 mb-6">{message}</p>
                <p className="text-sm text-gray-600">
                  Redirection vers votre espace en cours...
                </p>
              </div>
              <div className="flex justify-center">
                <Link
                  href="/app"
                  className="group bg-gradient-to-r from-redakia-primary to-blue-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center space-x-2"
                >
                  <span>Accéder à mon espace</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-red-800 mb-2">
                  Erreur de confirmation
                </h2>
                <p className="text-red-700 mb-6">{message}</p>
              </div>
              <div className="space-y-3">
                <Link
                  href="/auth"
                  className="group bg-gradient-to-r from-redakia-primary to-blue-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <span>Se connecter</span>
                </Link>
                <Link
                  href="/"
                  className="group text-gray-600 hover:text-redakia-primary transition-colors duration-300 flex items-center justify-center space-x-2"
                >
                  <span>Retour à l'accueil</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-redakia-bg-primary to-blue-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-10 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
            </div>
            <p className="text-gray-600 mt-4">Chargement...</p>
          </div>
        </div>
      </div>
    }>
      <ConfirmContent />
    </Suspense>
  );
}
