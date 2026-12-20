import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBusinessBySlug } from '../../../../lib/supabase';
import { buildBusinessViewModel, normalizeLang } from '../../../../lib/businessProfile';

export const revalidate = 60;

const LANGS = [
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
  { code: 'he', label: 'HE' }
];

const UI_LABELS = {
  ru: {
    back: 'Все компании',
    type: 'Тип (Schema.org)',
    group: 'Группа',
    address: 'Адрес',
    phone: 'Телефон',
    website: 'Сайт',
    hours: 'Часы работы',
    description: 'Описание',
    attributes: 'Дополнительные параметры',
    links: 'Ссылки и упоминания',
    faq: 'Частые вопросы',
    status: 'Статус',
    updated: 'Обновлено'
  },
  en: {
    back: 'All businesses',
    type: 'Type (Schema.org)',
    group: 'Category group',
    address: 'Address',
    phone: 'Phone',
    website: 'Website',
    hours: 'Opening hours',
    description: 'Description',
    attributes: 'Attributes',
    links: 'Links & mentions',
    faq: 'FAQ',
    status: 'Status',
    updated: 'Updated'
  },
  he: {
    back: 'כל העסקים',
    type: 'סוג (Schema.org)',
    group: 'קבוצה',
    address: 'כתובת',
    phone: 'טלפון',
    website: 'אתר',
    hours: 'שעות פעילות',
    description: 'תיאור',
    attributes: 'פרטים נוספים',
    links: 'קישורים ואזכורים',
    faq: 'שאלות נפוצות',
    status: 'סטטוס',
    updated: 'עודכן'
  }
};

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const lang = normalizeLang(resolvedParams.lang);
  const data = await getBusinessBySlug(resolvedParams.slug);

  if (!data) {
    return { title: 'Not Found' };
  }

  const vm = buildBusinessViewModel(data, lang);
  return {
    title: `${vm.title} — ${vm.typeLabel}`,
    description: vm.description || `${vm.title} (${vm.fullAddress})`
  };
}

export default async function BusinessPage({ params }) {
  const resolvedParams = await params;
  const lang = normalizeLang(resolvedParams.lang);
  const t = UI_LABELS[lang];
  const data = await getBusinessBySlug(resolvedParams.slug);

  if (!data) {
    notFound();
  }

  const vm = buildBusinessViewModel(data, lang);
  const attributeEntries = Object.entries(vm.attributes).filter(
    ([, val]) => val !== null && val !== undefined && String(val).trim() !== ''
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': vm.entityType || 'LocalBusiness',
    name: vm.title,
    description: vm.description || undefined,
    telephone: vm.phone || undefined,
    url: vm.website || undefined,
    sameAs: vm.sameAs.length > 0 ? vm.sameAs : undefined,
    openingHours: vm.openingHours || undefined,
    address: vm.fullAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: vm.fullAddress,
          addressCountry: 'IL'
        }
      : undefined
  };

  const faqJsonLd =
    vm.faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: vm.faq.map((entry) => ({
            '@type': 'Question',
            name: entry.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: entry.answer
            }
          }))
        }
      : null;

  const formattedDate = vm.updatedAt
    ? new Date(vm.updatedAt).toLocaleDateString(
        lang === 'he' ? 'he-IL' : lang === 'ru' ? 'ru-RU' : 'en-US'
      )
    : null;

  return (
    <main
      dir={vm.isRtl ? 'rtl' : 'ltr'}
      lang={vm.lang}
      style={{ maxWidth: '820px', margin: '0 auto', padding: '32px 20px' }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '24px'
        }}
      >
        <Link href={`/${vm.lang}`}>← {t.back}</Link>

        <nav aria-label="Language switcher" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {LANGS.map(({ code, label }) => {
            const active = code === vm.lang;
            return (
              <Link
                key={code}
                href={`/${code}/b/${vm.slug}`}
                hrefLang={code}
                style={{
                  fontWeight: active ? 700 : 400,
                  textDecoration: active ? 'none' : 'underline'
                }}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </header>

      <article>
        <h1 style={{ margin: '0 0 8px' }}>{vm.title}</h1>
        <p style={{ margin: '0 0 20px', opacity: 0.8 }}>
          <strong>{t.type}:</strong> {vm.typeLabel} ({vm.entityType})
          {vm.categoryGroup ? ` · ${t.group}: ${vm.categoryGroup}` : ''}
        </p>

        {vm.description && (
          <section style={{ marginBottom: '24px' }}>
            <h2>{t.description}</h2>
            <p>{vm.description}</p>
          </section>
        )}

        <section
          style={{
            background: '#f6f7f9',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '24px'
          }}
        >
          <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '10px 18px', margin: 0 }}>
            {vm.fullAddress && (
              <>
                <dt><strong>{t.address}:</strong></dt>
                <dd style={{ margin: 0 }}>{vm.fullAddress}</dd>
              </>
            )}
            {vm.phone && (
              <>
                <dt><strong>{t.phone}:</strong></dt>
                <dd style={{ margin: 0 }}>
                  <a href={`tel:${vm.phone}`}>{vm.phone}</a>
                </dd>
              </>
            )}
            {vm.website && (
              <>
                <dt><strong>{t.website}:</strong></dt>
                <dd style={{ margin: 0 }}>
                  <a href={vm.website} target="_blank" rel="noopener noreferrer">
                    {vm.websiteLabel}
                  </a>
                </dd>
              </>
            )}
            {vm.openingHours && (
              <>
                <dt><strong>{t.hours}:</strong></dt>
                <dd style={{ margin: 0 }}>{vm.openingHours}</dd>
              </>
            )}
            <dt><strong>{t.status}:</strong></dt>
            <dd style={{ margin: 0 }}>{vm.status}</dd>
            {formattedDate && (
              <>
                <dt><strong>{t.updated}:</strong></dt>
                <dd style={{ margin: 0 }}>{formattedDate}</dd>
              </>
            )}
          </dl>
        </section>

        {attributeEntries.length > 0 && (
          <section style={{ marginBottom: '24px' }}>
            <h2>{t.attributes}</h2>
            <ul>
              {attributeEntries.map(([key, value]) => (
                <li key={key}>
                  <strong>{key}:</strong> {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                </li>
              ))}
            </ul>
          </section>
        )}

        {vm.sameAsItems.length > 0 && (
          <section style={{ marginBottom: '24px' }}>
            <h2>{t.links}</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '8px' }}>
              {vm.sameAsItems.map(({ url, label }) => (
                <li key={url}>
                  <strong>{label}:</strong>{' '}
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {vm.faq.length > 0 && (
          <section>
            <h2>{t.faq}</h2>
            {vm.faq.map((entry, idx) => (
              <details key={`${idx}-${entry.question}`} style={{ marginBottom: '12px' }}>
                <summary><strong>{entry.question}</strong></summary>
                <p style={{ marginTop: '8px' }}>{entry.answer}</p>
              </details>
            ))}
          </section>
        )}
      </article>
    </main>
  );
}
