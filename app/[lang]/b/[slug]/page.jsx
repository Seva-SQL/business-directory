import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getBusinessBySlug } from '../../../../lib/supabase';
export const revalidate = 60;
const SUPPORTED_LANGS = ['ru', 'en', 'he'];
export async function generateMetadata({ params }) {
  const { lang, slug } = params;
  const biz = await getBusinessBySlug(slug);
  if (!biz) return {};
  const p = biz.profile || {};
  const title = p.names?.[lang] || biz.canonical_name || biz.slug;
  const description = p.descriptions?.[lang] || `${title} - ${biz.city || ''}`.trim();
  return { title, description };
}
export default async function BusinessPage({ params }) {
  const { lang, slug } = params;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();
  const biz = await getBusinessBySlug(slug);
  if (!biz) notFound();
  const p = biz.profile || {};
  const name = p.names?.[lang] || biz.canonical_name || biz.slug;
  const description = p.descriptions?.[lang] || '';
  const street = p.address?.street?.[lang] || p.address?.street?.en || '';
  const city = p.address?.city?.[lang] || biz.city || '';
  const fullAddress = [street, p.address?.house_number, city].filter(Boolean).join(', ');
  const isRtl = lang === 'he';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': biz.entity_type || 'LocalBusiness',
    name,
    description: description || undefined,
    telephone: biz.phone || undefined,
    url: biz.website || undefined,
    openingHours: p.opening_hours || undefined,
    address: fullAddress ? { '@type': 'PostalAddress', streetAddress: [street, p.address?.house_number].filter(Boolean).join(' '), addressLocality: city || undefined, addressCountry: p.address?.country || 'IL' } : undefined,
    sameAs: Array.isArray(p.sameAs) && p.sameAs.length ? p.sameAs : undefined
  };
  return (
    <article dir={isRtl ? 'rtl' : 'ltr'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav style={{ marginBottom: '20px', display: 'flex', gap: '12px', fontSize: '14px' }}>
        <Link href="/">← All businesses</Link><span>|</span>
        <Link href={`/ru/b/${slug}`}>RU</Link><Link href={`/en/b/${slug}`}>EN</Link><Link href={`/he/b/${slug}`}>HE</Link>
      </nav>
      <h1>{name}</h1>
      {description && <p style={{ fontSize: '18px' }}>{description}</p>}
      <section style={{ marginTop: '24px', padding: '16px', background: '#f9fafb', borderRadius: '8px' }}>
        {fullAddress && <p><strong>Address:</strong> {fullAddress}</p>}
        {biz.phone && <p><strong>Phone:</strong> <a href={`tel:${biz.phone}`}>{biz.phone}</a></p>}
        {biz.website && <p><strong>Website:</strong> <a href={biz.website} target="_blank" rel="noopener noreferrer">{biz.website}</a></p>}
        {p.opening_hours && <p><strong>Hours:</strong> {p.opening_hours}</p>}
      </section>
      {Array.isArray(p.faq) && p.faq.length > 0 && (
        <section style={{ marginTop: '24px' }}><h2>FAQ</h2>{p.faq.map((item, idx) => (<div key={idx} style={{ marginBottom: '12px' }}><strong>{item.q || item.question}</strong><p style={{ margin: '4px 0 0' }}>{item.a || item.answer}</p></div>))}</section>
      )}
    </article>
  );
}