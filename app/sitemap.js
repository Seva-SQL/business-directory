import { getAllBusinesses } from '../lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://business-directory-xi-drab.vercel.app';
  const businesses = await getAllBusinesses();
  const langs = ['ru', 'en', 'he'];
  const urls = [{ url: baseUrl, lastModified: new Date() }];

  for (const b of businesses) {
    for (const lang of langs) {
      urls.push({
        url: `${baseUrl}/${lang}/b/${b.slug}`,
        lastModified: new Date(),
      });
    }
  }

  return urls;
}
