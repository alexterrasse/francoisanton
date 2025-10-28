import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { status: 'error', message: 'Missing Supabase credentials' },
        { status: 500 }
      );
    }

    // Test simple : faire un fetch vers l'API REST de Supabase
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'HEAD',
      headers: {
        'apikey': supabaseAnonKey,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok || response.status === 404) {
      return NextResponse.json({
        status: 'ok',
        message: 'Supabase reachable',
        url: supabaseUrl.slice(0, 40) + '...',
      });
    }

    return NextResponse.json(
      { status: 'error', message: `Supabase returned ${response.status}` },
      { status: response.status }
    );
  } catch (error: any) {
    return NextResponse.json(
      { status: 'error', message: error.message },
      { status: 500 }
    );
  }
}
