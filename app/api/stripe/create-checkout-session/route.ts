import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import Stripe from 'stripe';

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-09-30.clover',
}) : null;

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  console.log('🔍 API Stripe - Début');
  try {
    if (!stripe) {
      return NextResponse.json(
        { error: 'Stripe non configuré' },
        { status: 500 }
      );
    }

    const { priceId, userId } = await request.json();
    console.log('🔍 API Stripe - Price ID:', priceId, 'User ID:', userId);

    // BYPASS TEMPORAIRE - Utiliser le userId du body
    if (!userId) {
      console.log('❌ API Stripe - User ID manquant dans le body');
      return NextResponse.json(
        { error: 'User ID requis' },
        { status: 400 }
      );
    }

    console.log('✅ BYPASS AUTH - User ID:', userId);

    // Récupérer les infos utilisateur depuis la base
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('email')
      .eq('id', userId)
      .single();

    if (userError || !userData) {
      console.log('❌ API Stripe - Utilisateur non trouvé:', userError?.message);
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    const user = { id: userId, email: userData.email };

    // Construire l'URL de base
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:3000`;
    console.log('🔍 API Stripe - Base URL:', baseUrl);

    // Créer la session de checkout Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${baseUrl}/app?success=true`,
      cancel_url: `${baseUrl}/app?canceled=true`,
      customer_email: user.email,
      metadata: {
        userId: user.id,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Erreur création session Stripe:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session de paiement' },
      { status: 500 }
    );
  }
}
