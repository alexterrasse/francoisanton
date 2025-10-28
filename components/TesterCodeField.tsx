"use client";

import { useState, useEffect } from 'react';
import { Gift, CheckCircle, XCircle, Loader } from 'lucide-react';
import { supabase } from '@/lib/supabase/browser';

interface TesterCodeFieldProps {
  onSuccess?: () => void;
  className?: string;
}

export default function TesterCodeField({ onSuccess, className = "" }: TesterCodeFieldProps) {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        console.log('✅ User ID récupéré:', user.id);
      }
    };
    getUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/tester/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code.trim(),
          userId: userId
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSuccess(true);
        setMessage(data.message);
        setCode('');
        if (onSuccess) {
          onSuccess();
        }
        // Recharger la page après 2 secondes pour mettre à jour l'interface
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setIsSuccess(false);
        setMessage(data.error || 'Erreur lors de la validation du code');
      }
    } catch (error) {
      console.error('Erreur validation code:', error);
      setIsSuccess(false);
      setMessage('Erreur de connexion. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-center mb-3">
        <Gift className="h-5 w-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-blue-900">Code d'invitation / Testeur</h3>
      </div>
      
      <p className="text-sm text-blue-700 mb-4">
        Vous avez un code d'invitation ? Entrez-le ci-dessous pour activer votre accès testeur.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Entrez votre code d'invitation"
            className="w-full px-3 py-2 border border-blue-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
            disabled={isLoading}
          />
        </div>
        
        <button
          type="submit"
          disabled={isLoading || !code.trim()}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {isLoading ? (
            <>
              <Loader className="h-4 w-4 animate-spin" />
              <span>Validation...</span>
            </>
          ) : (
            <>
              <Gift className="h-4 w-4" />
              <span>Activer le code</span>
            </>
          )}
        </button>
      </form>

      {message && (
        <div className={`mt-3 p-3 rounded-md flex items-center space-x-2 ${
          isSuccess 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {isSuccess ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <XCircle className="h-4 w-4 text-red-600" />
          )}
          <span className="text-sm">{message}</span>
        </div>
      )}
    </div>
  );
}
