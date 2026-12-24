import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Resvg } from '@resvg/resvg-js';
import jsQRModule from 'jsqr';
import opentype from 'opentype.js';
import { letterText, prepareText } from '../lib/lettering.ts';
import { FONTS, MAX_TEXT_LENGTH, PRESET_MESSAGES, THEMES } from '../lib/options.ts';
import { formatPhone, isValidPhone, normalizePhone } from '../lib/phone.ts';
import { buildStickerSvg } from '../lib/sticker.ts';

// jsqr CommonJS: Node varsayılan dışa aktarımı bir kat içeride verir.
const jsQR: typeof jsQRModule = (jsQRModule as any).default ?? jsQRModule;

const fonts = FONTS.map((meta) => {
  const file = readFileSync(new URL(`../public/fonts/${meta.file}`, import.meta.url));
  return { ...meta, font: opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)) };
});

const TEXTS = [
  '',
  'Ara',
  ...PRESET_MESSAGES,
  'ğüşıöç İIĞÜŞÖÇ 0532',
  'Çekoslovakyalılaştıramadıklarımızdan',
  'W'.repeat(MAX_TEXT_LENGTH),
  'a b '.repeat(MAX_TEXT_LENGTH / 4),
  'acil durumda araç sahibine ulaşmak için bu kodu telefonunuzla okutun teşekkürler',
];

function decode(svg: string): string | undefined {
  const image = new Resvg(svg, { fitTo: { mode: 'width', value: 400 } }).render();
  return jsQR(new Uint8ClampedArray(image.pixels), image.width, image.height)?.data;
}

const qrLayer = (svg: string) => svg.match(/<path [^>]*crispEdges[^>]*>/)?.[0];

test('QR her tema, yazı stili ve metinde okunur', () => {
  for (const theme of THEMES)
    for (const { id, font } of fonts)
      for (const text of TEXTS) {
        const svg = buildStickerSvg({ phone: '5551234567', text, theme: theme.id, font: id }, font);
        assert.equal(decode(svg), 'tel:+905551234567', `${theme.id} / ${id} / ${text}`);
      }
});

test('metin ve yazı stili QR çizimini değiştirmez', () => {
  const layers = fonts.flatMap(({ id, font }) =>
    TEXTS.map((text) => qrLayer(buildStickerSvg({ phone: '5551234567', text, theme: 'classic', font: id }, font))),
  );
  assert.ok(layers[0]);
  assert.equal(new Set(layers).size, 1);
});

test('metin her zaman kutusunun içinde kalır', () => {
  const box = { x: 72, y: 800, width: 656, height: 320 };
  for (const { id, font, tracking } of fonts)
    for (const text of TEXTS.filter(Boolean)) {
      const path = letterText(text, font, tracking, box);
      const bounds = new Resvg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200"><path d="${path}"/></svg>`,
      ).getBBox()!;
      const label = `${id} / ${text}`;
      assert.ok(bounds.x >= box.x - 12 && bounds.x + bounds.width <= box.x + box.width + 12, `yatay: ${label}`);
      // Aksan ve kuyruk payı: panelle arada 44, alt kenarla 72 birim boşluk var.
      assert.ok(bounds.y >= box.y - 40 && bounds.y + bounds.height <= box.y + box.height + 45, `dikey: ${label}`);
    }
});

test('yazı stilleri Türkçe harflerin tamamını içerir', () => {
  for (const { id, font } of fonts) assert.deepEqual(prepareText('çğıiöşü', font), ['ÇĞIİÖŞÜ'], id);
});

test('eksik numarada okunabilir QR üretilmez', () => {
  for (const phone of ['', '555123456', '1234567890'])
    assert.equal(decode(buildStickerSvg({ phone, text: 'Ara', theme: 'classic', font: 'tabela' }, fonts[0].font)), undefined);
});

test('numara biçimleri aynı sonuca iner', () => {
  for (const input of ['5551234567', '0555 123 45 67', '+90 (555) 123-45-67', '00905551234567'])
    assert.equal(normalizePhone(input), '5551234567', input);
  assert.equal(formatPhone('5551234567'), '555 123 45 67');
  assert.ok(isValidPhone('2121234567'));
  assert.ok(!isValidPhone('555'));
});
