import { expect, test } from '@playwright/test';

async function register(request, prefix) {
  const response = await request.post('/api/public/register', { data: {
    familyName: prefix + ' ' + Date.now(), password: 'LocalTest!2027',
    members: [{ name: 'Testadmin', position: 'mama', role: 'adult' }]
  } });
  expect(response.status()).toBe(201);
}

test('Spanish quick add uses translated categories, suggestions and product names', async ({ page }) => {
  await register(page.request, 'Compra');
  await page.addInitScript(() => localStorage.setItem('lx_family_language', 'es'));
  await page.route('**/api/integrations/bring/catalog', route => {
    expect(route.request().headers()['x-lx-language']).toBe('es');
    return route.fulfill({ json: { success: true, catalog: {
      locale: 'es-ES', source: 'bring', total: 1,
      sections: [{ id: 'lacteos', name: 'Lácteos', items: [{ id: 'Eier', name: 'Huevos', category: 'Lácteos' }] }]
    } } });
  });
  await page.goto('/?view=shopping');
  await page.locator('.release-notes-confirm').click();
  await expect(page.getByText('Huevos', { exact: true })).toBeVisible();
  await expect(page.getByText('Porree', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: /Lácteos/ }).filter({ hasNotText: 'Huevos' }).click();
  await page.getByRole('button', { name: /Huevos.*Lácteos/ }).click();
  await expect.poll(async () => {
    const data = await (await page.request.get('/api/resources/shoppingItems')).json();
    return data.records.find(record => record.name === 'Huevos')?.category;
  }).toBe('Lácteos');
});

test('cooking mode scales fractions and transfers the displayed amounts to the shopping list', async ({ page }) => {
  await register(page.request, 'Testküche');
  const recipe = await page.request.post('/api/resources/savedRecipes', { data: {
    title: 'Portionentest', servings: '1', ingredients: ['1 1/2 EL Öl', '0,25 TL Salz', '1 Dose Bohnen (400 g)'],
    instructions: 'Alle Zutaten verrühren.'
  } });
  expect(recipe.ok()).toBeTruthy();
  await page.goto('/?view=meals');
  await page.locator('.release-notes-confirm').click();
  await page.getByRole('button', { name: /Rezeptbuch/ }).click();
  await page.getByRole('button', { name: /Kochen Starten/ }).click();
  await expect(page.getByText('0,25 TL Salz', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '+', exact: true }).click();
  const expected = ['3 EL Öl', '0,5 TL Salz', '2 Dose Bohnen (400 g)'];
  for (const text of expected) await expect(page.getByText(text, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Auf Bring! Liste/ }).click();
  await expect.poll(async () => {
    const data = await (await page.request.get('/api/resources/shoppingItems')).json();
    return data.records.map(record => record.name);
  }).toEqual(expect.arrayContaining(expected));
});

test('legacy cleanup is opt-in, atomic and reversible beyond the first 250 entries', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await register(page.request, 'Altkalender');
  const records = Array.from({ length: 252 }, (_, i) => ({
    id: 'ics-1790000000000-' + i + '-abcd', uid: 'old-' + i, memberId: 'all',
    title: 'Alttermin ' + i, date: '1990-08-05', time: '', occurrenceKey: '1990-08-05T',
    category: 'Importiert', allDay: true
  }));
  const keep = { ...records[0], id: 'normal', title: 'Privat' };
  const bulk = await page.request.post('/api/resources/events/bulk', { data: { records: [...records, keep] } });
  expect(bulk.ok()).toBeTruthy();
  const archive = (api, selection) => api.post('/api/calendar/imports/legacy/archive', { data: { selection } });
  for (const invalid of [keep, { ...records[1], title: 'Changed' }, records[0]]) {
    expect((await archive(page.request, [records[0], invalid])).status()).toBe(409);
  }
  await register(request, 'Andere Familie');
  expect((await archive(request, [records[0]])).status()).toBe(409);
  const events = async () => (await (await page.request.get('/api/resources/events')).json()).records;
  expect(await events()).toHaveLength(253);
  await page.goto('/?view=calendar');
  await page.locator('.release-notes-confirm').click();
  await page.getByRole('button', { name: 'Dateiimporte verwalten' }).click();
  const dialog = page.getByRole('dialog', { name: 'Kalenderdatei importieren' });
  const action = dialog.getByRole('button', { name: /Auswahl in den Papierkorb/ });
  await expect(action).toBeDisabled();
  const search = dialog.getByRole('searchbox');
  await search.fill('Alttermin 251');
  await dialog.getByRole('checkbox', { name: /Alle Treffer auswählen \(1\)/ }).check();
  page.once('dialog', prompt => prompt.dismiss());
  await action.click();
  expect(await events()).toHaveLength(253);
  await search.clear();
  await expect(action).toBeDisabled();
  await dialog.getByRole('checkbox', { name: /Alle Treffer auswählen \(252\)/ }).check();
  await expect(dialog.getByText('Privat', { exact: false })).toHaveCount(0);
  await expect.poll(() => dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  page.once('dialog', prompt => prompt.accept());
  await action.click();
  await expect(dialog.getByRole('status')).toContainText('252 Termine im Papierkorb');
  expect((await events()).map(e => e.id)).toEqual(['normal']);
  await page.goto('/?view=admin');
  const restore = page.getByRole('button', { name: 'Zurückholen', exact: true });
  await expect(restore).toHaveCount(250);
  await page.getByRole('button', { name: 'Weitere Einträge laden' }).click();
  await expect(restore).toHaveCount(252);
  await restore.last().click();
  await expect(restore).toHaveCount(251);
  expect(await events()).toHaveLength(2);
  expect((await (await request.get('/api/recycle-bin')).json()).records).toHaveLength(0);
});
