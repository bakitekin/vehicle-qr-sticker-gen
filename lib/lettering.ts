import type { Font } from 'opentype.js';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Line {
  text: string;
  /** 1 birimlik punto için satır genişliği */
  unitWidth: number;
}

/** Aynı etikette en büyük satır, en küçüğün en fazla bu kadar katı olabilir. */
const MAX_SIZE_RATIO = 1.7;
const MAX_SIZE = 230;
const MAX_LINES = 6;
/** Bundan uzun kelimeler okunmayacak kadar küçülmek yerine bölünür. */
const MAX_WORD_LENGTH = 18;

export function supportsChar(font: Font, char: string): boolean {
  return /\s/.test(char) || font.charToGlyphIndex(char) > 0;
}

/** Metni Türkçe kurallarla büyütür, fontta olmayan karakterleri (emoji vb.) atar. */
export function prepareText(text: string, font: Font): string[] {
  const upper = text.normalize('NFC').toLocaleUpperCase('tr-TR');
  return Array.from(upper)
    .filter((char) => supportsChar(font, char))
    .join('')
    .split(/\s+/)
    .filter(Boolean)
    .flatMap(splitLongWord);
}

function splitLongWord(word: string): string[] {
  const chars = Array.from(word);
  const size = Math.ceil(chars.length / Math.ceil(chars.length / MAX_WORD_LENGTH));
  const parts: string[] = [];
  for (let i = 0; i < chars.length; i += size) parts.push(chars.slice(i, i + size).join(''));
  return parts;
}

function measure(font: Font, text: string, tracking: number): number {
  return font.getAdvanceWidth(text, 1) + tracking * (Array.from(text).length - 1);
}

function capHeight(font: Font): number {
  const units = font.tables.os2?.sCapHeight || font.charToGlyph('H').getMetrics().yMax;
  return units / font.unitsPerEm;
}

/** Üst satırdaki Ş'nin kuyruğu alt satırdaki İ'nin noktasına değmesin diye satır arası, em cinsinden. */
function lineGap(font: Font, cap: number): number {
  const tail = -font.charToGlyph('Ş').getMetrics().yMin / font.unitsPerEm;
  const dot = font.charToGlyph('İ').getMetrics().yMax / font.unitsPerEm - cap;
  return tail + dot + 0.02;
}

/** Kelimeleri verilen sayıda satıra, en uzun satır en kısa olacak şekilde böler. */
function breakLines(words: string[], count: number, width: (from: number, to: number) => number): string[] {
  const n = words.length;
  // best[k][i]: ilk i kelimeyi k satıra bölmenin en düşük maliyeti
  const best = Array.from({ length: count + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const cut = Array.from({ length: count + 1 }, () => new Array<number>(n + 1).fill(0));
  best[0][0] = 0;
  for (let k = 1; k <= count; k++) {
    for (let i = k; i <= n; i++) {
      for (let j = k - 1; j < i; j++) {
        const cost = best[k - 1][j] + width(j, i) ** 2;
        if (cost < best[k][i]) {
          best[k][i] = cost;
          cut[k][i] = j;
        }
      }
    }
  }
  const lines: string[] = [];
  for (let k = count, end = n; k > 0; k--) {
    const start = cut[k][end];
    lines.unshift(words.slice(start, end).join(' '));
    end = start;
  }
  return lines;
}

/**
 * Metni kutuya afiş gibi dizer: her satır kendi puntosuyla kutu genişliğine yaklaşır.
 * Sonuç her zaman kutunun içinde kalır; QR'ın yeri metinden etkilenmez.
 */
export function letterText(text: string, font: Font, tracking: number, box: Box): string {
  const words = prepareText(text, font);
  if (words.length === 0) return '';

  const cap = capHeight(font);
  const gap = lineGap(font, cap);
  let chosen: { lines: Line[]; sizes: number[]; score: number } | null = null;

  const cache = new Map<string, number>();
  const width = (line: string) => {
    let value = cache.get(line);
    if (value === undefined) cache.set(line, (value = measure(font, line, tracking)));
    return value;
  };

  for (let count = 1; count <= Math.min(MAX_LINES, words.length); count++) {
    const lines = breakLines(words, count, (a, b) => width(words.slice(a, b).join(' '))).map((line) => ({
      text: line,
      unitWidth: width(line),
    }));
    const natural = lines.map((line) => Math.min(MAX_SIZE, box.width / line.unitWidth));
    const smallest = Math.min(...natural);
    const sizes = natural.map((size) => Math.min(size, smallest * MAX_SIZE_RATIO));
    const scale = Math.min(1, box.height / blockHeight(sizes, cap, gap));
    const fitted = sizes.map((size) => size * scale);
    // Okunurluğu en küçük satır belirler; eşitlikte alanı daha iyi dolduran kazanır.
    const area = fitted.reduce((sum, size, i) => sum + size * cap * lines[i].unitWidth * size, 0);
    const score = Math.min(...fitted) + 60 * (area / (box.width * box.height));
    if (!chosen || score > chosen.score) chosen = { lines, sizes: fitted, score };
  }

  const { lines, sizes } = chosen!;
  let top = box.y + (box.height - blockHeight(sizes, cap, gap)) / 2;
  return lines
    .map((line, i) => {
      if (i > 0) top += gap * Math.max(sizes[i - 1], sizes[i]);
      const baseline = top + cap * sizes[i];
      top = baseline;
      const x = box.x + (box.width - line.unitWidth * sizes[i]) / 2;
      return font.getPath(line.text, x, baseline, sizes[i], { letterSpacing: tracking }).toPathData(2);
    })
    .join('');
}

function blockHeight(sizes: number[], cap: number, gap: number): number {
  return sizes.reduce(
    (sum, size, i) => sum + cap * size + (i > 0 ? gap * Math.max(sizes[i - 1], size) : 0),
    0,
  );
}
