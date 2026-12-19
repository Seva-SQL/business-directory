import { supabase } from '../lib/supabase';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://business-directory-xi-drab.vercel.app';
const LANGS = ['ru', 'en', 'he'];

export const revalidate = 3600;

export default async function sitemap() {
  const { data: businesses, error } = await supabase
    .from('businesses')
    .select('slug, updated_at');

  const safeBusinesses = error || !Array.isArray(businesses) ? [] : businesses;

  const homeEntries = LANGS.map((lang) => ({
    url: `${BASE_URL}/${lang}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 1,
    alternates: {
      languages: {
        ru: `${BASE_URL}/ru`,
        en: `${BASE_URL}/en`,
        he: `${BASE_URL}/he`
      }
    }
  }));

  const businessEntries = safeBusinesses.flatMap((biz) => {
    const lastModified = biz.updated_at ? new Date(biz.updated_at) : new Date();
    const alternates = {
      languages: {
        ru: `${BASE_URL}/ru/b/${biz.slug}`,
        en: `${BASE_URL}/en/b/${biz.slug}`,
        he: `${BASE_URL}/he/b/${biz.slug}`
      }
    };

    return LANGS.map((lang) => ({
      url: `${BASE_URL}/${lang}/b/${biz.slug}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates
    }));
  });

  return [...homeEntries, ...businessEntries];
}
