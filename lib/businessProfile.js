export const SUPPORTED_LANGS = ['ru', 'en', 'he'];

export function normalizeLang(lang) {
  const value = String(lang || 'en').toLowerCase();
  return SUPPORTED_LANGS.includes(value) ? value : 'en';
}

export function parseProfile(rawProfile) {
  let value = rawProfile;

  if (Array.isArray(value) && typeof value[0] === 'string') {
    value = value[0];
  }

  if (typeof value === 'string') {
    try {
      value = JSON.parse(value || '{}');
    } catch {
      value = {};
    }
  }

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return value;
}

function translateHoursString(raw, lang) {
  const text = String(raw || '').trim();
  if (!text) return '';

  return text
    .replace(/вс\s*[-–—]\s*чт/giu, lang === 'he' ? 'א׳-ה׳' : lang === 'en' ? 'Sun-Thu' : 'вс-чт')
    .replace(/пн\s*[-–—]\s*пт/giu, lang === 'he' ? 'ב׳-ו׳' : lang === 'en' ? 'Mon-Fri' : 'пн-пт')
    .replace(/сб/giu, lang === 'he' ? 'שבת' : lang === 'en' ? 'Sat' : 'сб')
    .replace(/вс/giu, lang === 'he' ? 'א׳' : lang === 'en' ? 'Sun' : 'вс')
    .replace(/sun\s*[-–—]\s*thu/giu, lang === 'he' ? 'א׳-ה׳' : lang === 'ru' ? 'вс-чт' : 'Sun-Thu')
    .replace(/א['׳]?\s*[-–—]\s*ה['׳]?/giu, lang === 'ru' ? 'вс-чт' : lang === 'en' ? 'Sun-Thu' : 'א׳-ה׳');
}

export function pickLocalized(field, lang, fallback = '') {
  if (!field) return fallback;

  if (typeof field === 'string') {
    return translateHoursString(field, lang) || field;
  }

  if (typeof field === 'object' && !Array.isArray(field)) {
    const direct = field[lang];
    if (typeof direct === 'string' && direct.trim() !== '') {
      const hasRussianDays = /вс|пн|чт|сб/iu.test(direct);
      if (lang === 'he' && hasRussianDays) {
        return translateHoursString(direct, 'he');
      }
      if (lang === 'en' && hasRussianDays) {
        return translateHoursString(direct, 'en');
      }
      return direct.trim();
    }

    const order = ['en', 'ru', 'he'];
    for (const key of order) {
      const val = field[key];
      if (typeof val === 'string' && val.trim() !== '') {
        return translateHoursString(val, lang) || val.trim();
      }
    }
  }

  return fallback;
}

export function formatFullAddress(business, lang) {
  const profile = parseProfile(business?.profile);
  const address = profile.address && typeof profile.address === 'object' ? profile.address : {};

  const street = pickLocalized(address.street, lang, '');
  const houseNumber = address.house_number ? String(address.house_number).trim() : '';
  const city = pickLocalized(address.city, lang, business?.city || '');
  const country = address.country ? String(address.country).trim() : '';

  const streetPart = [street, houseNumber].filter(Boolean).join(' ').trim();
  return [streetPart, city, country].filter(Boolean).join(', ');
}

export function normalizeFaq(rawFaq, lang) {
  if (!Array.isArray(rawFaq)) return [];

  return rawFaq
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const question = pickLocalized(item.question ?? item.q, lang, '');
      const answer = pickLocalized(item.answer ?? item.a, lang, '');
      if (!question || !answer) return null;
      return { question, answer };
    })
    .filter(Boolean);
}

const DOMAIN_LABELS = [
  { match: (h, u) => h === 'maps.app.goo.gl' || h === 'goo.gl' && u.includes('maps') || h.includes('google.') && u.includes('/maps'), label: 'Google Maps' },
  { match: (h) => h.includes('waze.com'), label: 'Waze' },
  { match: (h) => h.includes('instagram.com'), label: 'Instagram' },
  { match: (h) => h.includes('facebook.com') || h === 'fb.com' || h === 'fb.me', label: 'Facebook' },
  { match: (h) => h.includes('tiktok.com'), label: 'TikTok' },
  { match: (h) => h.includes('youtube.com') || h === 'youtu.be', label: 'YouTube' },
  { match: (h) => h.includes('linkedin.com'), label: 'LinkedIn' },
  { match: (h) => h === 't.me' || h.includes('telegram.me'), label: 'Telegram' },
  { match: (h) => h === 'wa.me' || h.includes('whatsapp.com'), label: 'WhatsApp' },
  { match: (h) => h.includes('easy.co.il'), label: 'Easy.co.il' },
  { match: (h) => h.includes('d.co.il') || h.includes('zap.co.il'), label: 'Zap / d.co.il' },
  { match: (h) => h.includes('tripadvisor.'), label: 'Tripadvisor' },
  { match: (h) => h.includes('yelp.'), label: 'Yelp' },
  { match: (h) => h.includes('rest.co.il'), label: 'Rest.co.il' },
  { match: (h) => h.includes('ontopo.'), label: 'Ontopo' },
  { match: (h) => h.includes('b144.co.il'), label: 'B144' },
  { match: (h) => h.includes('fresha.com'), label: 'Fresha' },
  { match: (h) => h.includes('booksy.com'), label: 'Booksy' },
  { match: (h) => h.includes('treatwell.'), label: 'Treatwell' },
  { match: (h) => h.includes('x.com') || h.includes('twitter.com'), label: 'X (Twitter)' }
];

export function getLinkLabel(rawUrl, explicitLabel) {
  if (explicitLabel && String(explicitLabel).trim() !== '') {
    return String(explicitLabel).trim();
  }

  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const full = rawUrl.toLowerCase();

    for (const rule of DOMAIN_LABELS) {
      if (rule.match(host, full)) {
        return rule.label;
      }
    }

    return host;
  } catch {
    return String(rawUrl);
  }
}

export function normalizeSameAsItems(rawSameAs) {
  if (!Array.isArray(rawSameAs)) return [];

  const seen = new Set();
  const items = [];

  for (const entry of rawSameAs) {
    const url = typeof entry === 'string' ? entry.trim() : String(entry?.url || '').trim();
    const explicitLabel = typeof entry === 'object' && entry !== null ? entry.label || entry.name || entry.platform : '';

    if (!url || !/^https?:\/\//i.test(url)) continue;
    if (seen.has(url)) continue;

    seen.add(url);
    items.push({
      url,
      label: getLinkLabel(url, explicitLabel)
    });
  }

  return items;
}

export function normalizeSameAs(rawSameAs) {
  return normalizeSameAsItems(rawSameAs).map((item) => item.url);
}

export function buildBusinessViewModel(business, rawLang) {
  const lang = normalizeLang(rawLang);
  const profile = parseProfile(business?.profile);

  const title = pickLocalized(profile.names, lang, business?.canonical_name || business?.slug || '');
  const description = pickLocalized(profile.descriptions, lang, '');
  const entityType = business?.entity_type || 'LocalBusiness';
  const categoryGroup = business?.category_group || '';
  const typeLabel = pickLocalized(profile.type_labels, lang, entityType);
  const fullAddress = formatFullAddress(business, lang);
  const openingHours = pickLocalized(profile.opening_hours, lang, '');
  const faq = normalizeFaq(profile.faq, lang);
  const sameAsItems = normalizeSameAsItems(profile.sameAs);
  const sameAs = sameAsItems.map((item) => item.url);
  const attributes =
    profile.attributes && typeof profile.attributes === 'object' && !Array.isArray(profile.attributes)
      ? profile.attributes
      : {};

  return {
    id: business?.id,
    slug: business?.slug,
    lang,
    isRtl: lang === 'he',
    status: business?.status || 'draft',
    title,
    description,
    entityType,
    categoryGroup,
    typeLabel,
    fullAddress,
    phone: business?.phone || '',
    website: business?.website || '',
    websiteLabel: business?.website ? getLinkLabel(business.website, '') : '',
    openingHours,
    faq,
    sameAs,
    sameAsItems,
    attributes,
    updatedAt: business?.updated_at || null
  };
}
