import assert from 'node:assert/strict';
import { scaleIngredientQuantity } from '../shared/recipeQuantities.js';
import test from 'node:test';
import { extractRecipeDocument } from './recipeImporter.js';

test('JSON-LD ingredient entities and mixed fractions become decimal quantities', () => {
  const ingredients = ['1 &frac12; TL Salz', '&#188; TL Gewürz', '½ Bund Kräuter', '1½ EL Öl', '200 g Reis', 'Salz &amp; Pfeffer'];
  const html = '<script type="application/ld+json">' + JSON.stringify({ '@type': 'Recipe', name: 'Test', recipeIngredient: ingredients }) + '</script>';
  const result = extractRecipeDocument(html, 'https://example.org/recipe');
  assert.deepEqual(result.recipe.ingredients, ['1,5 TL Salz', '0,25 TL Gewürz', '0,5 Bund Kräuter', '1,5 EL Öl', '200 g Reis', 'Salz & Pfeffer']);
});

test('actual cooking mode scaler preserves quarters and package-size notes', () => {
  const scale = multiplier => text => scaleIngredientQuantity(text, multiplier);
  assert.equal(scale(1)('0,25 TL Salz'), '0,25 TL Salz');
  assert.equal(scale(2)('0,25 TL Salz'), '0,5 TL Salz');
  assert.equal(scale(0.5)('0,25 TL Salz'), '0,125 TL Salz');
  assert.equal(scale(2)('1,5 TL Salz'), '3 TL Salz');
  assert.equal(scale(2)('1 Dose Bohnen (400 g)'), '2 Dose Bohnen (400 g)');
  assert.equal(scale(2)('1–2 EL Öl'), '2–4 EL Öl');
});

test('slash fractions, mixed numbers and ranges scale without rewriting other numbers', () => {
  for (const [ingredient, expected] of [
    ['1/2 TL Zucker', '1 TL Zucker'], ['1 1/2 EL Öl', '3 EL Öl'],
    ['1 ½ EL Öl', '3 EL Öl'], ['½–1 TL Gewürz', '1–2 TL Gewürz'],
    ['1 / 4 - 1 1/2 kg', '0,5 - 3 kg'], ['2 x 100 g', '4 x 100 g'],
    ['1⁄2kg Reis', '1kg Reis'], ['1 1/0 TL', '1 1/0 TL'], ['1/0 TL', '1/0 TL'],
    ['Salz (1–2 g)', 'Salz (1–2 g)'], ['1–2/0 EL', '1–2/0 EL']
  ]) assert.equal(scaleIngredientQuantity(ingredient, 2), expected);
  const data = { '@type': 'Recipe', name: 'Test', recipeIngredient: ['1 1/2 TL', '1/4–1/2 EL'] };
  const html = '<script type="application/ld+json">' + JSON.stringify(data) + '</script>';
  assert.deepEqual(extractRecipeDocument(html, 'https://example.org/recipe').recipe.ingredients,
    ['1,5 TL', '0,25–0,5 EL']);
});
