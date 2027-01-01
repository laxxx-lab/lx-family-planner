import { APP_LOCALES } from '../shared/appLocales.js';
import { fallbackSections } from './bringFallback.js';
import BringApi from 'bring-shopping';
import { shoppingItemIcon } from '../shared/shoppingItemIcons.js';

const CATALOG_TTL_MS = 12 * 60 * 60 * 1000;
const CATALOG_TIMEOUT_MS = 8_000;
const DEFAULT_CATALOG_LOCALE = 'de-DE';

const SECTION_ICONS = [
  [/obst|gemüse|früchte|fruit|vegetable/i, '🥦'],
  [/brot|gebäck|bread|bakery|pastr/i, '🥨'],
  [/milch|käse|dairy|milk|cheese|egg/i, '🥛'],
  [/fleisch|fisch|meat|fish|seafood/i, '🐟'],
  [/zutaten|gewürze|ingredient|spice|condiment/i, '🫙'],
  [/fertig|tiefkühl|frozen|convenience|ready/i, '❄️'],
  [/getreide|grain|cereal|pasta/i, '🌾'],
  [/snacks|süss|süß|sweet|candy/i, '🍫'],
  [/getränke|tabak|beverage|drink|tobacco/i, '🧃'],
  [/haushalt|household|cleaning/i, '🧽'],
  [/pflege|gesundheit|care|health|hygiene/i, '🧴'],
  [/tierbedarf|pet/i, '🐾'],
  [/baumarkt|garten|diy|garden|hardware/i, '🌿']
];

const cachedCatalogs = new Map();
const pendingCatalogs = new Map();

function normalizeCatalogLocale(locale) {
  const language = String(locale || '').trim().toLowerCase().slice(0, 2);
  return APP_LOCALES[language] || DEFAULT_CATALOG_LOCALE;
}

function cleanLabel(value, fallback = '') {
  return String(value || fallback).trim().slice(0, 120);
}

function sectionIcon(name) {
  return (
    SECTION_ICONS.find(([pattern]) => pattern.test(name))?.[1] ||
    '🛒'
  );
}

function makeSectionId(name, index) {
  const slug = name
    .toLocaleLowerCase('de-DE')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || `bereich-${index + 1}`;
}

export function normalizeBringCatalog(
  payload,
  source = 'bring',
  locale = DEFAULT_CATALOG_LOCALE
) {
  const catalogLocale = normalizeCatalogLocale(payload?.language || locale);
  const sectionFallbackLabel = catalogLocale.startsWith('en')
    ? 'Section'
    : 'Bereich';
  const sourceSections = Array.isArray(payload?.catalog?.sections)
    ? payload.catalog.sections
    : [];
  const seen = new Set();
  const sections = sourceSections
    .map((section, sectionIndex) => {
      const name = cleanLabel(
        section?.name || section?.sectionId,
        `${sectionFallbackLabel} ${sectionIndex + 1}`
      );
      const icon = sectionIcon(section?.sectionId || name);
      const items = (Array.isArray(section?.items) ? section.items : [])
        .map((item, itemIndex) => {
          const itemName = cleanLabel(item?.name || item?.itemId);
          const normalizedName = itemName.toLocaleLowerCase('de-DE');
          if (!itemName || seen.has(normalizedName)) return null;
          seen.add(normalizedName);
          return {
            id: cleanLabel(item?.itemId, `${sectionIndex}-${itemIndex}`),
            name: itemName,
            category: name,
            icon: shoppingItemIcon(item?.itemId || itemName, shoppingItemIcon(itemName, icon))
          };
        })
        .filter(Boolean);
      return {
        id: makeSectionId(name, sectionIndex),
        name,
        icon,
        items
      };
    })
    .filter(section => section.items.length > 0);

  return {
    locale: catalogLocale,
    source,
    sections,
    total: sections.reduce((sum, section) => sum + section.items.length, 0),
    updatedAt: Date.now()
  };
}

export function fallbackCatalog(locale = DEFAULT_CATALOG_LOCALE) {
  const language = normalizeCatalogLocale(locale);
  const sections = fallbackSections(language.slice(0, 2));
  return normalizeBringCatalog({ language, catalog: { sections } }, 'fallback', language);
}

async function fetchLiveCatalog(locale) {
  const client = new BringApi({ mail: '', password: '' });
  let timer;
  try {
    return await Promise.race([
      client.loadCatalog(locale),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error('Bring!-Katalog Zeitüberschreitung')),
          CATALOG_TIMEOUT_MS
        );
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function loadBringCatalog(locale = DEFAULT_CATALOG_LOCALE) {
  const catalogLocale = normalizeCatalogLocale(locale);
  if (catalogLocale === 'zh-CN') return fallbackCatalog(catalogLocale);
  const cached = cachedCatalogs.get(catalogLocale);
  if (cached && Date.now() - cached.updatedAt < CATALOG_TTL_MS) {
    return cached;
  }
  if (pendingCatalogs.has(catalogLocale)) {
    return pendingCatalogs.get(catalogLocale);
  }

  const pending = (async () => {
    try {
      const liveCatalog = normalizeBringCatalog(
        await fetchLiveCatalog(catalogLocale),
        'bring',
        catalogLocale
      );
      if (liveCatalog.locale !== catalogLocale || liveCatalog.total === 0) {
        throw new Error('Bring!-Katalog ist leer oder in einer anderen Sprache');
      }
      cachedCatalogs.set(catalogLocale, liveCatalog);
    } catch (error) {
      if (!cachedCatalogs.has(catalogLocale)) {
        cachedCatalogs.set(catalogLocale, fallbackCatalog(catalogLocale));
      }
      console.warn(`Bring!-Katalog nicht erreichbar: ${error.message}`);
    } finally {
      pendingCatalogs.delete(catalogLocale);
    }
    return cachedCatalogs.get(catalogLocale);
  })();
  pendingCatalogs.set(catalogLocale, pending);
  return pending;
}
