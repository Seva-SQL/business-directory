import { getAllBusinesses } from '../../lib/supabase';
export const revalidate = 60;
export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://business-directory.vercel.app';
  const businesses = await getAllBusinesses();
  const lines = ['# Business Directory', '> Structured local business listings (RU / EN / HE).', '', '## Listings'];
  for (const b of businesses) {
    const desc = b.profile?.descriptions?.en || b.entity_type || 'LocalBusiness';
    lines.push(`- [${b.canonical_name || b.slug}](${baseUrl}/en/b/${b.slug}): ${desc} | Phone: ${b.phone || 'N/A'} | City: ${b.city || 'N/A'}`);
  }
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}