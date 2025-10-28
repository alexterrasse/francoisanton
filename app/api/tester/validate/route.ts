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
    console.log('🔍 API tester/validate - Recherche du code:', code.trim());
    const { data: codeData, error: codeError } = await supabase
      .from('tester_codes')
      .select('*')
      .eq('code', code.trim())
      .eq('is_active', true)
      .single();
    
    console.log('🔍 API tester/validate - Résultat recherche:', { codeData, codeError });

    console.log('Résultat requête code:', { codeData, codeError });

    if (codeError || !codeData) {
      console.log('❌ API tester/validate - Code invalide:', { codeError, codeData });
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

    // Mettre à jour l'utilisateur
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
        userEmail: 'test@example.com', // TODO: Récupérer l'email de l'utilisateur
        userName: 'Utilisateur Test', // TODO: Récupérer le nom de l'utilisateur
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
