import assert from 'node:assert/strict';
import test from 'node:test';
import BringApi from 'bring-shopping';
import { APP_LOCALES } from '../shared/appLocales.js';
import { fallbackCatalog, loadBringCatalog } from './bringCatalog.js';

test('all eight local catalogues retain product IDs and translated departments', () => {
  const eggs = { de: 'Eier', en: 'Eggs', es: 'Huevos', fr: 'Œufs', nl: 'Eieren', it: 'Uova', pl: 'Jajka', zh: '鸡蛋' };
  for (const [language, name] of Object.entries(eggs)) {
    const catalog = fallbackCatalog(language);
    assert.equal(catalog.locale, APP_LOCALES[language]);
    assert.equal(catalog.total, 112);
    assert.equal(new Set(catalog.sections.map(s => s.id)).size, 12);
    const item = catalog.sections.flatMap(s => s.items).find(i => i.id === 'Eier');
    assert.equal(item.name, name);
    if (language !== 'de') assert.notEqual(item.category, 'Milch & Käse');
  }
});

test('catalog requests share only matching languages and reject a wrong-language response', async t => {
  const calls = [];
  t.mock.method(BringApi.prototype, 'loadCatalog', async locale => {
    calls.push(locale);
    if (locale === 'pl-PL') throw new Error('offline');
    return { language: locale === 'fr-FR' ? 'de-DE' : locale, catalog: { sections: [
      { sectionId: 'Milch & Käse', name: 'Lácteos', items: [{ itemId: 'Eier', name: 'Huevos' }] }
    ] } };
  });
  const [a, b, fr, pl, zh] = await Promise.all(['es-ES', 'es', 'fr', 'pl', 'zh'].map(loadBringCatalog));
  assert.equal(a, b);
  assert.equal(a.sections[0].items[0].name, 'Huevos');
  assert.equal(a.source, 'bring');
  assert.deepEqual(calls, ['es-ES', 'fr-FR', 'pl-PL']);
  for (const fallback of [fr, pl, zh]) assert.equal(fallback.source, 'fallback');
  assert.equal(fr.locale, 'fr-FR');
  assert.equal(pl.locale, 'pl-PL');
  assert.equal(zh.locale, 'zh-CN');
});
