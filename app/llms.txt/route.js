import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return new Response(
      JSON.stringify({ ok: false, reason: 'Missing env', hasUrl: Boolean(url), hasKey: Boolean(key) }, null, 2),
      { headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }

  const supabase = createClient(url, key);
  const { data, error } = await supabase.from('businesses').select('slug, canonical_name');

  return new Response(
    JSON.stringify({ ok: !error, count: data?.length ?? 0, error, data }, null, 2),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } }
  );
}
