import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getBusinessBySlug } from '../../../../lib/supabase';

export const revalidate = 60;

const SUPPORTED_LANGS = ['ru', 'en', 'he'];

const LABELS = {
  ru: {
    back: '← Все компании',
    description: 'Описание',
    address: 'Адрес',
    phone: 'Телефон',
    website: 'Сайт',
    hours: 'Часы работы',
    faq: 'Частые вопросы',
  },
  en: {
    back: '← All businesses',
    description: 'About',
    address: 'Address',
    phone: 'Phone',
    website: 'Website',
    hours: 'Hours',
    faq: 'FAQ',
  },
  he: {
    back: 'כל העסקים ←',
    description: 'תיאור',
    address: 'כתובת',
    phone: 'טלפון',
    website: 'אתר',
    hours: 'שעות פתיחה',
    faq: 'שאלות נפוצות',
  },
};

export async function generateMetadata({ params }) {
  const { lang, slug } = params;
  const biz = await getBusinessBySlug(slug);
  if (!biz) return {};
  const p = biz.profile || {};
  const title = p.names?.[lang] || biz.canonical_name || biz.slug;
  const description =
    p.descriptions?.[lang] ||
    p.descriptions?.en ||
    biz.short_description ||
    `${title} - ${biz.city || ''}`.trim();
  return { title, description };
}

export default async function BusinessPage({ params }) {
  const { lang, slug } = params;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const biz = await getBusinessBySlug(slug);
  if (!biz) notFound();

  const t = LABELS[lang] || LABELS.en;
  const p = biz.profile || {};
  const name = p.names?.[lang] || biz.canonical_name || biz.slug;
  const description =
    p.descriptions?.[lang] ||
    p.descriptions?.en ||
    p.description?.[lang] ||
    biz.short_description ||
    biz.description ||
    '';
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
    address: fullAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: [street, p.address?.house_number].filter(Boolean).join(' '),
          addressLocality: city || undefined,
          addressCountry: p.address?.country || 'IL',
        }
      : undefined,
    sameAs: Array.isArray(p.sameAs) && p.sameAs.length ? p.sameAs : undefined,
  };

  return (
    <article dir={isRtl ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav style={{ marginBottom: '20px', display: 'flex', gap: '12px', fontSize: '14px' }}>
        <Link href="/">{t.back}</Link>
        <span>|</span>
        {SUPPORTED_LANGS.map((l) => (
          <Link
            key={l}
            href={`/${l}/b/${slug}`}
            style={{ fontWeight: l === lang ? 'bold' : 'normal', textDecoration: l === lang ? 'none' : 'underline' }}
          >
            {l.toUpperCase()}
          </Link>
        ))}
      </nav>
      <h1>{name}</h1>
      {description && (
        <p style={{ fontSize: '18px', color: '#374151', marginTop: '8px' }}>
          {description}
        </p>
      )}
      <section style={{ marginTop: '24px', padding: '16px', background: '#f9fafb', borderRadius: '8px' }}>
        {description && (
          <p>
            <strong>{t.description}:</strong> {description}
          </p>
        )}
        {fullAddress && (
          <p>
            <strong>{t.address}:</strong> {fullAddress}
          </p>
        )}
        {biz.phone && (
          <p>
            <strong>{t.phone}:</strong> <a href={`tel:${biz.phone}`}>{biz.phone}</a>
          </p>
        )}
        {biz.website && (
          <p>
            <strong>{t.website}:</strong>{' '}
            <a href={biz.website} target="_blank" rel="noopener noreferrer">
              {biz.website}
            </a>
          </p>
        )}
        {p.opening_hours && (
          <p>
            <strong>{t.hours}:</strong> {p.opening_hours}
          </p>
        )}
      </section>
      {Array.isArray(p.faq) && p.faq.length > 0 && (
        <section style={{ marginTop: '24px' }}>
          <h2>{t.faq}</h2>
          {p.faq.map((item, idx) => {
            const q = typeof item.q === 'object' ? item.q[lang] || item.q.en : item.q || item.question;
            const a = typeof item.a === 'object' ? item.a[lang] || item.a.en : item.a || item.answer;
            return (
              <div key={idx} style={{ marginBottom: '12px' }}>
                <strong>{q}</strong>
                <p style={{ margin: '4px 0 0' }}>{a}</p>
              </div>
            );
          })}
        </section>
      )}
    </article>
  );
}
