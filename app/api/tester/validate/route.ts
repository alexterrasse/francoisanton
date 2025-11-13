import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 API tester/validate - Début');
    const body = await request.json();
    console.log('🔍 API tester/validate - Body reçu:', { code: body.code, userId: body.userId });
    const { code, userId } = body;

    if (!code || !code.trim()) {
      return NextResponse.json(
        { error: 'Code requis' },
        { status: 400 }
      );
    }

    console.log('🔍 API tester/validate - Création client Supabase');
    const supabase = await createClient();
    console.log('🔍 API tester/validate - Client Supabase créé');
    
    // Test de connexion Supabase
    console.log('🔍 API tester/validate - Test connexion Supabase');
    const { data: testData, error: testError } = await supabase
      .from('tester_codes')
      .select('count')
      .limit(1);
    console.log('🔍 API tester/validate - Test connexion:', { testData, testError });
    
    // BYPASS TEMPORAIRE - Récupérer l'utilisateur depuis le body de la requête
    if (!userId) {
      console.log('❌ API tester/validate - User ID manquant');
      return NextResponse.json(
        { error: 'User ID requis' },
        { status: 400 }
      );
    }

    console.log('✅ BYPASS AUTH - User ID:', userId);

    // Vérifier et activer le code testeur
    console.log('🔍 API tester/validate - Recherche du code:', code.trim().toUpperCase());
    const { data: codeData, error: codeError } = await supabase
      .from('tester_codes')
      .select('*')
      .eq('code', code.trim().toUpperCase())
      .eq('is_active', true)
      .maybeSingle();
    
    console.log('🔍 API tester/validate - Résultat recherche:', { 
      codeData: codeData ? { id: codeData.id, code: codeData.code, name: codeData.name } : null, 
      codeError: codeError ? { message: codeError.message, code: codeError.code } : null 
    });

    if (codeError) {
      console.error('❌ API tester/validate - Erreur lors de la recherche du code:', codeError);
      return NextResponse.json({ error: 'Erreur lors de la vérification du code.' }, { status: 500 });
    }

    if (!codeData) {
      console.log('❌ API tester/validate - Code non trouvé ou inactif:', code.trim().toUpperCase());
      return NextResponse.json({ error: 'Code invalide ou inactif.' }, { status: 400 });
    }
    
    console.log('✅ API tester/validate - Code trouvé:', codeData);

    // Vérifier l'expiration
    if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Code expiré.' }, { status: 400 });
    }

    // Vérifier le nombre d'utilisations
    if (codeData.current_uses >= codeData.max_uses) {
      return NextResponse.json({ error: 'Code déjà utilisé le nombre maximum de fois.' }, { status: 400 });
    }

    // Vérifier si l'utilisateur a déjà utilisé ce code (optionnel - on peut permettre la réutilisation)
    const { data: existingUsage } = await supabase
      .from('tester_usage')
      .select('id')
      .eq('user_id', userId)
      .eq('code_id', codeData.id)
      .single();

    // Si l'utilisateur a déjà utilisé ce code, on peut soit :
    // 1. L'autoriser à le réutiliser (commenter la ligne suivante)
    // 2. Ou l'empêcher (décommenter la ligne suivante)
    // if (existingUsage) {
    //   return NextResponse.json({ error: 'Vous avez déjà utilisé ce code.' }, { status: 400 });
    // }

    // Vérifier si l'utilisateur existe dans la table users, sinon le créer
    // Récupérer aussi l'email pour la notification
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id, email')
      .eq('id', userId)
      .maybeSingle();

    if (checkError) {
      console.error('Erreur vérification utilisateur:', checkError);
      return NextResponse.json({ error: 'Erreur lors de la vérification de l\'utilisateur.' }, { status: 500 });
    }

    // Récupérer les informations de l'utilisateur pour la notification
    let userEmail = 'Email non disponible';
    let userName = 'Utilisateur';
    
    // Essayer de récupérer l'email depuis la table users
    if (existingUser?.email) {
      userEmail = existingUser.email;
      userName = existingUser.email.split('@')[0];
    } else {
      // Si pas d'email dans users, essayer de récupérer depuis auth.users avec service role
      try {
        const { createServiceClient } = await import('@/lib/supabase/server');
        const serviceClient = await createServiceClient();
        const { data: authUser, error: authError } = await serviceClient.auth.admin.getUserById(userId);
        
        if (!authError && authUser?.user?.email) {
          userEmail = authUser.user.email;
          userName = authUser.user.user_metadata?.full_name || 
                     authUser.user.user_metadata?.name || 
                     authUser.user.email.split('@')[0] || 
                     userName;
        }
      } catch (error) {
        console.error('Erreur récupération email depuis auth:', error);
      }
    }

    if (!existingUser) {
      // Créer l'utilisateur dans la table users s'il n'existe pas
      console.log('🔍 Création de l\'utilisateur dans la table users');
      const { error: createError } = await supabase
        .from('users')
        .insert({
          id: userId,
          email: userEmail !== 'Email non disponible' ? userEmail : null,
          is_tester: true,
          tester_code_id: codeData.id,
          tester_activated_at: new Date().toISOString(),
          tester_expires_at: codeData.expires_at,
          subscription_status: null,
          stripe_customer_id: null,
          stripe_subscription_id: null
        });

      if (createError) {
        console.error('Erreur création utilisateur:', createError);
        return NextResponse.json({ error: 'Erreur lors de la création de l\'utilisateur.' }, { status: 500 });
      }
      console.log('✅ Utilisateur créé dans la table users');
    } else {
      // Mettre à jour l'utilisateur existant
      console.log('🔍 Mise à jour de l\'utilisateur existant');
      const { error: userError } = await supabase
        .from('users')
        .update({
          is_tester: true,
          tester_code_id: codeData.id,
          tester_activated_at: new Date().toISOString(),
          tester_expires_at: codeData.expires_at
        })
        .eq('id', userId);

      if (userError) {
        console.error('Erreur mise à jour utilisateur:', userError);
        return NextResponse.json({ error: 'Erreur lors de l\'activation du code.' }, { status: 500 });
      }
      console.log('✅ Utilisateur mis à jour');
    }

    // Enregistrer l'utilisation
    const { error: usageError } = await supabase
      .from('tester_usage')
      .insert({
        code_id: codeData.id,
        user_id: userId,
        page_activated: request.nextUrl.pathname,
        user_agent: request.headers.get('user-agent') || 'unknown'
      });

    if (usageError) {
      console.error('Erreur enregistrement utilisation:', usageError);
    }

    // Incrémenter le compteur d'utilisation
    await supabase
      .from('tester_codes')
      .update({ current_uses: codeData.current_uses + 1 })
      .eq('id', codeData.id);

    // Envoyer une notification admin
    try {
      await sendTesterActivationNotification({
        userEmail: userEmail,
        userName: userName,
        code: code.trim(),
        codeName: codeData.name,
        expiresAt: codeData.expires_at
      });
    } catch (notificationError) {
      console.error('Erreur notification:', notificationError);
      // Ne pas faire échouer la requête si la notification échoue
    }

    return NextResponse.json({
      success: true,
      message: '✅ Code accepté — accès activé. Vous pouvez utiliser Redakia maintenant.',
      expiresAt: codeData.expires_at
    });

  } catch (error) {
    console.error('Erreur API validation code:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

async function sendTesterActivationNotification({
  userEmail,
  userName,
  code,
  codeName,
  expiresAt
}: {
  userEmail: string;
  userName: string;
  code: string;
  codeName: string;
  expiresAt: string;
}) {
  const emailData = {
    from: 'Redakia Testers <onboarding@resend.dev>',
    to: 'alexandreterrasse.france@gmail.com',
    subject: `[Redakia] Nouveau testeur activé - ${userName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #1e40af; margin: 0;">Nouveau testeur activé</h2>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
          <h3 style="color: #374151; margin-top: 0;">Informations du testeur :</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Nom :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${userName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Email :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${userEmail}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Code utilisé :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${code}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Nom du code :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${codeName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Date d'activation :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${new Date().toLocaleString('fr-FR')}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #6b7280;">Expire le :</td>
              <td style="padding: 8px 0;">${expiresAt ? new Date(expiresAt).toLocaleString('fr-FR') : 'Jamais'}</td>
            </tr>
          </table>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: #f0f9ff; border-radius: 6px; border-left: 4px solid #0ea5e9;">
          <p style="margin: 0; color: #0c4a6e; font-size: 14px;">
            🎉 <strong>Nouveau testeur :</strong> ${userName} a activé son accès testeur avec le code "${code}".
          </p>
        </div>
      </div>
    `
  };

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(emailData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Erreur Resend: ${errorData.message || 'Erreur inconnue'}`);
  }

  return await response.json();
}
