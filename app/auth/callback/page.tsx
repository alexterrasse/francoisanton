"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/browser';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function AuthCallback() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Erreur de session:', error);
          setStatus('error');
          setMessage('Erreur lors de la confirmation de votre email');
          setTimeout(() => {
            router.push('/auth');
          }, 3000);
          return;
        }

        if (data.session) {
          setStatus('success');
          setMessage('Email confirmé avec succès ! Redirection...');
          setTimeout(() => {
            router.push('/app');
          }, 2000);
        } else {
          setStatus('error');
          setMessage('Session non trouvée');
          setTimeout(() => {
            router.push('/auth');
          }, 3000);
        }
      } catch (error) {
        console.error('Erreur inattendue:', error);
        setStatus('error');
        setMessage('Une erreur inattendue s\'est produite');
        setTimeout(() => {
          router.push('/auth');
        }, 3000);
      }
    };

    handleAuthCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {status === 'loading' && (
            <>
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Confirmation en cours...
              </h2>
              <p className="text-gray-600">
                Nous confirmons votre email, veuillez patienter.
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Email confirmé !
              </h2>
              <p className="text-gray-600">
                {message}
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Erreur de confirmation
              </h2>
              <p className="text-gray-600">
                {message}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
