import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    // Utiliser le client normal pour l'instant
    const supabase = await createClient();
    
    // Vérifier que l'utilisateur est connecté
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Utilisateur non connecté' },
        { status: 401 }
      );
    }

    // Récupérer les informations de l'utilisateur
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select(`
        is_tester,
        tester_activated_at,
        tester_expires_at,
        tester_code_id
      `)
      .eq('id', user.id)
      .single();

    if (userError) {
      console.error('Erreur récupération utilisateur:', userError);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des données' },
        { status: 500 }
      );
    }

    // Vérifier si l'accès testeur est encore valide
    let isTesterValid = false;
    if (userData.is_tester) {
      if (!userData.tester_expires_at || new Date(userData.tester_expires_at) > new Date()) {
        isTesterValid = true;
      }
    }

      // Récupérer les informations du code testeur si nécessaire
      let codeName = null;
      let code = null;
      
      if (userData.tester_code_id) {
        const { data: codeData } = await supabase
          .from('tester_codes')
          .select('name, code')
          .eq('id', userData.tester_code_id)
          .single();
        
        if (codeData) {
          codeName = codeData.name;
          code = codeData.code;
        }
      }

      return NextResponse.json({
        isTester: userData.is_tester,
        isTesterValid,
        activatedAt: userData.tester_activated_at,
        expiresAt: userData.tester_expires_at,
        codeName,
        code
      });

  } catch (error) {
    console.error('Erreur API statut testeur:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
