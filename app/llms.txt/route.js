import { getAllBusinesses } from '../../lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://business-directory-xi-drab.vercel.app';
  const businesses = await getAllBusinesses();

  const lines = [
    '# Business Directory',
    '> Structured local business listings (RU / EN / HE).',
    '',
    '## Listings',
  ];

  for (const b of businesses) {
    lines.push(
      `- [${b.canonical_name}](${baseUrl}/en/b/${b.slug}) | [RU](${baseUrl}/ru/b/${b.slug}) | [HE](${baseUrl}/he/b/${b.slug})`
    );
  }

  return new Response(lines.join('\n') + '\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
