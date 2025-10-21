import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    
    // Vérifier l'authentification
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Récupérer les préférences actives de l'utilisateur
    const { data: preferences, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Erreur lors de la récupération des préférences:', error);
      return NextResponse.json({ error: 'Erreur lors de la récupération des préférences' }, { status: 500 });
    }

    return NextResponse.json({ preferences });
  } catch (error) {
    console.error('Erreur API user-preferences GET:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    
    // Vérifier l'authentification
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const body = await request.json();
    const { preference_text } = body;

    if (!preference_text || preference_text.trim().length === 0) {
      return NextResponse.json({ error: 'Le texte de préférence est requis' }, { status: 400 });
    }

    // Enregistrer la nouvelle préférence
    const { data: preference, error } = await supabase
      .from('user_preferences')
      .insert({
        user_id: user.id,
        preference_text: preference_text.trim(),
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de l\'enregistrement de la préférence:', error);
      return NextResponse.json({ error: 'Erreur lors de l\'enregistrement de la préférence' }, { status: 500 });
    }

    return NextResponse.json({ 
      message: 'Préférence enregistrée avec succès',
      preference 
    });
  } catch (error) {
    console.error('Erreur API user-preferences POST:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = createClient();
    
    // Vérifier l'authentification
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const preferenceId = searchParams.get('id');

    if (!preferenceId) {
      return NextResponse.json({ error: 'ID de préférence requis' }, { status: 400 });
    }

    // Désactiver la préférence (soft delete)
    const { error } = await supabase
      .from('user_preferences')
      .update({ is_active: false })
      .eq('id', preferenceId)
      .eq('user_id', user.id);

    if (error) {
      console.error('Erreur lors de la suppression de la préférence:', error);
      return NextResponse.json({ error: 'Erreur lors de la suppression de la préférence' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Préférence supprimée avec succès' });
  } catch (error) {
    console.error('Erreur API user-preferences DELETE:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
