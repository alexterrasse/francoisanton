"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/browser';
import { User } from '@supabase/supabase-js';

interface AccessStatus {
  hasAccess: boolean;
  isTester: boolean;
  isTesterValid: boolean;
  hasStripeSubscription: boolean;
  loading: boolean;
}

export function useAccess() {
  const [accessStatus, setAccessStatus] = useState<AccessStatus>({
    hasAccess: false,
    isTester: false,
    isTesterValid: false,
    hasStripeSubscription: false,
    loading: true
  });

  useEffect(() => {
    const checkAccess = async () => {
      try {
        // Vérifier si l'utilisateur est connecté
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError || !user) {
          setAccessStatus({
            hasAccess: false,
            isTester: false,
            isTesterValid: false,
            hasStripeSubscription: false,
            loading: false
          });
          return;
        }

        // Récupérer les informations de l'utilisateur
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select(`
            is_tester,
            tester_activated_at,
            tester_expires_at
          `)
          .eq('id', user.id)
          .single();

        if (userError) {
          console.error('Erreur récupération utilisateur:', userError);
          setAccessStatus({
            hasAccess: false,
            isTester: false,
            isTesterValid: false,
            hasStripeSubscription: false,
            loading: false
          });
          return;
        }

        // Vérifier le statut testeur
        const isTester = userData.is_tester || false;
        let isTesterValid = false;
        
        if (isTester) {
          // Vérifier si l'accès testeur n'est pas expiré
          if (!userData.tester_expires_at || new Date(userData.tester_expires_at) > new Date()) {
            isTesterValid = true;
          }
        }

        // Vérifier l'abonnement Stripe
        const { data: subscriptionData } = await supabase
          .from('users')
          .select('subscription_status, stripe_customer_id')
          .eq('id', user.id)
          .single();
        
        const hasStripeSubscription = subscriptionData?.subscription_status === 'active';

        // L'utilisateur a accès s'il est testeur valide OU a un abonnement Stripe
        const hasAccess = isTesterValid || hasStripeSubscription;

        setAccessStatus({
          hasAccess,
          isTester,
          isTesterValid,
          hasStripeSubscription,
          loading: false
        });

      } catch (error) {
        console.error('Erreur vérification accès:', error);
        setAccessStatus({
          hasAccess: false,
          isTester: false,
          isTesterValid: false,
          hasStripeSubscription: false,
          loading: false
        });
      }
    };

    checkAccess();
  }, []);

  return accessStatus;
}
