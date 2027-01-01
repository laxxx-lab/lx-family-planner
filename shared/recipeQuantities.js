const fractions = {
  '¼': 1/4, '½': 1/2, '¾': 3/4, '⅐': 1/7, '⅑': 1/9, '⅒': 1/10,
  '⅓': 1/3, '⅔': 2/3, '⅕': 1/5, '⅖': 2/5, '⅗': 3/5, '⅘': 4/5,
  '⅙': 1/6, '⅚': 5/6, '⅛': 1/8, '⅜': 3/8, '⅝': 5/8, '⅞': 7/8
};
const glyphs = Object.keys(fractions).join('');
const amount = '(?:(?:\\d+\\s*)?[' + glyphs + ']|(?:\\d+\\s+)?\\d+\\s*[/⁄]\\s*\\d+|\\d+(?:[.,]\\d+)?)';
// Match only the leading amount. Package sizes and preparation notes are literal.
const prefix = new RegExp(
  '^(\\s*)(' + amount + ')(?:([ \\t]*[-–][ \\t]*)(' + amount + '))?' +
  '(?!\\s*(?:[/⁄]|\\d+\\s*[/⁄]|[-–]\\s*\\d))(?=\\s|\\p{L}|$)', 'u'
);

function valueOfAmount(text) {
  const fraction = fractions[text.at(-1)];
  if (fraction) return Number(text.slice(0, -1)) + fraction;
  const match = text.match(/^(?:(\d+)\s+)?(\d+)\s*[/⁄]\s*(\d+)$/);
  if (match) return Number(match[1] || 0) + Number(match[2]) / Number(match[3]);
  return Number(text.replace(',', '.'));
}

export function scaleIngredientQuantity(ingredient, multiplier = 1) {
  if (typeof ingredient !== 'string') return String(ingredient ?? '');
  if (!Number.isFinite(multiplier) || multiplier <= 0) return ingredient;
  return ingredient.replace(prefix, (match, spaces, first, dash, last) => {
    const scale = text => {
      if (multiplier === 1 && /^[\d.,]+$/.test(text)) return text;
      const result = valueOfAmount(text) * multiplier;
      if (!Number.isFinite(result)) return null;
      return String(Number(result.toFixed(6))).replace('.', ',');
    };
    const start = scale(first);
    const end = last ? scale(last) : '';
    if (start === null || end === null) return match;
    return spaces + start + (dash || '') + end;
  });
}
