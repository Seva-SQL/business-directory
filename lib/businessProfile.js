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

export function pickLocalized(field, lang, fallback = '') {
  if (!field) return fallback;
  if (typeof field === 'string') return field;

  const order = [lang, 'en', 'ru', 'he'];
  for (const key of order) {
    const val = field[key];
    if (typeof val === 'string' && val.trim() !== '') {
      return val.trim();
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

export function normalizeSameAs(rawSameAs) {
  if (!Array.isArray(rawSameAs)) return [];
  return rawSameAs
    .map((entry) => (typeof entry === 'string' ? entry.trim() : entry?.url?.trim()))
    .filter((url) => Boolean(url) && /^https?:\/\//i.test(url));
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
  const sameAs = normalizeSameAs(profile.sameAs);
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
    openingHours,
    faq,
    sameAs,
    attributes,
    updatedAt: business?.updated_at || null
  };
}
