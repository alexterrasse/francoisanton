"use client";

import { useState, useEffect } from 'react';
import { X, Check, Star, Gift, CreditCard, Shield, Zap } from 'lucide-react';
import { supabase } from '@/lib/supabase/browser';
import TesterCodeField from './TesterCodeField';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscriptionSuccess: () => void;
  onTesterSuccess: () => void;
}

export default function PaywallModal({ 
  isOpen, 
  onClose, 
  onSubscriptionSuccess, 
  onTesterSuccess 
}: PaywallModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      // Récupérer l'utilisateur connecté
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        setError('Vous devez être connecté pour vous abonner.');
        setIsLoading(false);
        return;
      }

      console.log('✅ User ID récupéré:', user.id);

      // Rediriger vers Stripe Checkout
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Inclure les cookies pour la session Supabase
        body: JSON.stringify({
          priceId: 'price_1SLk5YBCm6ICmefCsNVErENJ', // Price ID Stripe pour 7.99€/mois
          userId: user.id // Envoyer le userId dans le body
        }),
      });

      const { url } = await response.json();
      
      if (url) {
        window.location.href = url;
      } else {
        throw new Error('Erreur lors de la création de la session de paiement');
      }
    } catch (error) {
      console.error('Erreur abonnement:', error);
      setError('Erreur lors de l\'initialisation du paiement. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header - Non fermable */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Star className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Accédez à Redakia Pro</h2>
                <p className="text-blue-100">Débloquez toutes les fonctionnalités</p>
              </div>
            </div>
            <div className="text-sm text-blue-100">
              🔒 Accès requis
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Plan d'abonnement */}
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Abonnement Pro</h3>
                <div className="flex items-baseline justify-center space-x-2">
                  <span className="text-5xl font-bold text-blue-600">7,99€</span>
                  <span className="text-gray-500">/mois</span>
                </div>
                <p className="text-gray-600 mt-2">Facturation mensuelle • Annulable à tout moment</p>
              </div>

              {/* Fonctionnalités incluses */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 flex items-center">
                  <Zap className="h-5 w-5 text-yellow-500 mr-2" />
                  Fonctionnalités incluses
                </h4>
                <div className="space-y-3">
                  {[
                    'Bilans psychologiques illimités',
                    'IA avancée pour l\'analyse',
                    'Templates personnalisables',
                    'Export PDF professionnel',
                    'Support prioritaire',
                    'Sauvegarde cloud sécurisée'
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bouton d'abonnement */}
              <button
                onClick={handleSubscribe}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Initialisation...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-5 w-5" />
                    <span>S'abonner maintenant</span>
                  </>
                )}
              </button>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {/* Sécurité */}
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                <Shield className="h-4 w-4" />
                <span>Paiement sécurisé par Stripe</span>
              </div>
            </div>

            {/* Code testeur */}
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Gift className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Code d'invitation</h3>
                <p className="text-gray-600">Vous avez un code testeur ?</p>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
                <TesterCodeField 
                  onSuccess={onTesterSuccess}
                  className="bg-transparent border-0 p-0"
                />
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500">
                  💡 <strong>Conseil :</strong> Les codes testeurs offrent un accès gratuit temporaire
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-center">
              <p className="text-sm text-gray-500">
                En continuant, vous acceptez nos{' '}
                <a href="/conditions" className="text-blue-600 hover:text-blue-700 underline">
                  conditions d'utilisation
                </a>{' '}
                et notre{' '}
                <a href="/privacy" className="text-blue-600 hover:text-blue-700 underline">
                  politique de confidentialité
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
