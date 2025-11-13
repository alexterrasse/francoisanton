"use client";

import { useState } from 'react';
import { X, CreditCard, Key } from 'lucide-react';
import { supabase } from '@/lib/supabase/browser';

interface PaywallModalProps {
  isOpen: boolean;
  onClose?: () => void; // Optionnel car le paywall ne doit pas être fermable
  onAccessGranted?: () => void;
}

export default function PaywallModal({ isOpen, onClose, onAccessGranted }: PaywallModalProps) {
  const [testerCode, setTesterCode] = useState('');
  const [validatingCode, setValidatingCode] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [redirectingToStripe, setRedirectingToStripe] = useState(false);

  // Debug
  console.log('🔍 PaywallModal render - isOpen:', isOpen);

  // Toujours rendre le composant pour qu'il puisse être affiché
  if (!isOpen) {
    console.log('🔍 PaywallModal - isOpen=false, ne pas afficher');
    return null;
  }

  console.log('🔍 PaywallModal - AFFICHAGE DU PAYWALL');

  const handleTesterCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidatingCode(true);
    setCodeError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setCodeError('Vous devez être connecté');
        setValidatingCode(false);
        return;
      }

      console.log('🔍 Envoi du code testeur:', testerCode.trim(), 'pour user:', user.id);
      
      const response = await fetch('/api/tester/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: testerCode.trim(),
          userId: user.id,
        }),
      });

      console.log('🔍 Réponse API reçue, status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Erreur API:', errorData);
        setCodeError(errorData.error || 'Erreur lors de la validation du code');
        setValidatingCode(false);
        return;
      }

      const result = await response.json();
      console.log('🔍 Résultat API:', result);

      if (result.success) {
        console.log('✅ Code accepté - accès activé');
        // Code accepté, rafraîchir la page pour mettre à jour l'accès
        if (onAccessGranted) {
          onAccessGranted();
        } else {
          // Attendre un peu pour que la base de données soit mise à jour
          setTimeout(() => {
            window.location.reload();
          }, 500);
        }
      } else {
        console.error('❌ Code refusé:', result.error);
        setCodeError(result.error || 'Code invalide ou expiré');
        setValidatingCode(false);
      }
    } catch (error) {
      console.error('Erreur validation code:', error);
      setCodeError('Erreur lors de la validation du code');
    } finally {
      setValidatingCode(false);
    }
  };

  const handleSubscribe = async () => {
    setRedirectingToStripe(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setRedirectingToStripe(false);
        return;
      }

      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
        }),
      });

      const result = await response.json();

      if (result.url) {
        window.location.href = result.url;
      } else {
        setRedirectingToStripe(false);
        alert('Erreur lors de la création de la session de paiement');
      }
    } catch (error) {
      console.error('Erreur création session Stripe:', error);
      setRedirectingToStripe(false);
      alert('Erreur lors de la redirection vers Stripe');
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full mx-4 overflow-hidden">
        {/* Header - Pas de bouton de fermeture car non-closable */}
        <div className="bg-gradient-to-r from-redakia-primary to-blue-600 p-6 text-white">
          <h2 className="text-2xl font-bold">Accès à Redakia</h2>
          <p className="text-white/90 mt-1">Choisissez votre mode d'accès</p>
        </div>

        <div className="p-8 space-y-6">
          {/* Option 1 : Abonnement */}
          <div className="border-2 border-gray-200 rounded-xl p-6 hover:border-redakia-primary transition-all">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-r from-redakia-primary/10 to-blue-600/10 rounded-xl">
                <CreditCard className="h-6 w-6 text-redakia-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Abonnement mensuel</h3>
                <p className="text-gray-600 mb-4">
                  Accès complet à toutes les fonctionnalités de Redakia pour 7,99€/mois.
                </p>
                <button
                  onClick={handleSubscribe}
                  disabled={redirectingToStripe}
                  className="bg-gradient-to-r from-redakia-primary to-blue-600 hover:from-redakia-primary-dark hover:to-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {redirectingToStripe ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Redirection...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      S'abonner (7,99€/mois)
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Séparateur */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-4 text-gray-500">ou</span>
            </div>
          </div>

          {/* Option 2 : Code testeur */}
          <div className="border-2 border-gray-200 rounded-xl p-6 hover:border-green-500 transition-all">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl">
                <Key className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Code testeur</h3>
                <p className="text-gray-600 mb-4">
                  Vous avez un code d'invitation ? Entrez-le ci-dessous pour obtenir un accès gratuit.
                </p>
                <form onSubmit={handleTesterCodeSubmit} className="space-y-3">
                  <div>
                    <input
                      type="text"
                      value={testerCode}
                      onChange={(e) => setTesterCode(e.target.value.toUpperCase())}
                      placeholder="Entrez votre code testeur"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all font-medium"
                      disabled={validatingCode}
                    />
                    {codeError && (
                      <p className="text-red-600 text-sm mt-2">{codeError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={!testerCode.trim() || validatingCode}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {validatingCode ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Vérification...
                      </>
                    ) : (
                      <>
                        <Key className="h-4 w-4" />
                        Activer le code
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

