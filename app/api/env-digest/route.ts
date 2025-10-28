import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  return NextResponse.json({
    supabase_url_present: !!supabaseUrl,
    supabase_url_preview: supabaseUrl ? `${supabaseUrl.slice(0, 8)}...${supabaseUrl.slice(-8)}` : 'missing',
    supabase_anon_present: !!supabaseAnonKey,
    supabase_anon_preview: supabaseAnonKey ? `${supabaseAnonKey.slice(0, 8)}...${supabaseAnonKey.slice(-8)}` : 'missing',
    site_url: siteUrl || 'not set',
  });
}
