import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, userId, page, timestamp, userAgent } = body;

    // Validation des données
    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: 'Message requis' },
        { status: 400 }
      );
    }

    // Enregistrer en base de données
    const supabase = await createClient();
    
    const { data, error } = await supabase
      .from('feedback')
      .insert({
        message: message.trim(),
        user_id: userId,
        page_url: page,
        user_agent: userAgent,
        created_at: timestamp,
        status: 'new'
      });

    if (error) {
      console.error('Erreur Supabase:', error);
      return NextResponse.json(
        { error: 'Erreur lors de l\'enregistrement' },
        { status: 500 }
      );
    }

    // Envoyer l'email de notification
    try {
      await sendFeedbackEmail({
        message: message.trim(),
        userId,
        page,
        timestamp,
        userAgent
      });
    } catch (emailError) {
      console.error('Erreur envoi email:', emailError);
      // Ne pas faire échouer la requête si l'email échoue
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur API feedback:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

async function sendFeedbackEmail({ message, userId, page, timestamp, userAgent }: {
  message: string;
  userId: string;
  page: string;
  timestamp: string;
  userAgent: string;
}) {
  // Configuration pour l'envoi d'email
  const emailData = {
    from: 'Redakia Feedback <onboarding@resend.dev>',
    to: 'alexandreterrasse.france@gmail.com',
    subject: `[Redakia Feedback] Nouveau message de ${userId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #1e40af; margin: 0;">Nouveau feedback Redakia</h2>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
          <h3 style="color: #374151; margin-top: 0;">Message :</h3>
          <div style="background: #f9fafb; padding: 15px; border-radius: 6px; border-left: 4px solid #3b82f6;">
            ${message.replace(/\n/g, '<br>')}
          </div>
          
          <h3 style="color: #374151; margin-top: 20px;">Informations :</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Utilisateur :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${userId}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Page :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${page}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #6b7280;">Date :</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${new Date(timestamp).toLocaleString('fr-FR')}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #6b7280;">Navigateur :</td>
              <td style="padding: 8px 0;">${userAgent}</td>
            </tr>
          </table>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: #f0f9ff; border-radius: 6px; border-left: 4px solid #0ea5e9;">
          <p style="margin: 0; color: #0c4a6e; font-size: 14px;">
            💡 <strong>Conseil :</strong> Répondez directement à cet email pour contacter l'utilisateur.
          </p>
        </div>
      </div>
    `
  };

  // Utiliser l'API Resend (gratuite jusqu'à 3000 emails/mois)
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

