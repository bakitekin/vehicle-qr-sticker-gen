import type { Font } from 'opentype.js';
import qrcode from 'qrcode-generator';
import { letterText } from './lettering.ts';
import { FONTS, THEMES, type StickerOptions } from './options.ts';
import { formatPhone, isValidPhone, phoneToTelUri } from './phone.ts';

/**
 * Etiketin tek çizim kaynağı. Önizleme, PNG ve SVG aynı çıktıyı kullanır;
 * ekranda görünen ile basılan bu yüzden birebir aynıdır.
 */
export const STICKER_WIDTH = 800;
export const STICKER_HEIGHT = 1200;
const PRINT_WIDTH_MM = 80;
const PRINT_HEIGHT_MM = 120;

// "tel:+90…" her zaman 17 bayttır ve Q düzeyinde sürüm 2'ye (25×25) sığar.
const QR_VERSION = 2;
const QR_ERROR_CORRECTION = 'Q';
const QR_MODULES = 17 + 4 * QR_VERSION;
const QUIET_ZONE = 4;
/** Tam sayı olmalı: modül kenarları dışa aktarımda piksel sınırına oturur. */
const MODULE = 22;

const PANEL_SIZE = MODULE * (QR_MODULES + 2 * QUIET_ZONE);
const PANEL_INSET = (STICKER_WIDTH - PANEL_SIZE) / 2;
const QR_ORIGIN = PANEL_INSET + QUIET_ZONE * MODULE;

const BORDER = 18;
const CORNER = 88;

const TEXT_TOP = PANEL_INSET + PANEL_SIZE + 44;
const TEXT_BOX = { x: 72, y: TEXT_TOP, width: STICKER_WIDTH - 144, height: STICKER_HEIGHT - 72 - TEXT_TOP };

const FINDERS = [
  [0, 0],
  [0, QR_MODULES - 7],
  [QR_MODULES - 7, 0],
] as const;

const isFinder = (row: number, col: number) =>
  FINDERS.some(([r, c]) => row >= r && row < r + 7 && col >= c && col < c + 7);

function rect(x: number, y: number, size: number, r: number): string {
  const s = size - 2 * r;
  return `M${x + r} ${y}h${s}a${r} ${r} 0 0 1 ${r} ${r}v${s}a${r} ${r} 0 0 1 ${-r} ${r}h${-s}a${r} ${r} 0 0 1 ${-r} ${-r}v${-s}a${r} ${r} 0 0 1 ${r} ${-r}z`;
}

/** Köşe gözleri konumları matristen bilinerek çizilir; veri modüllerine dokunulmaz. */
function findersPath(): string {
  return FINDERS.map(([row, col]) => {
    const x = QR_ORIGIN + col * MODULE;
    const y = QR_ORIGIN + row * MODULE;
    return (
      rect(x, y, 7 * MODULE, 1.5 * MODULE) +
      rect(x + MODULE, y + MODULE, 5 * MODULE, 0.8 * MODULE) +
      rect(x + 2 * MODULE, y + 2 * MODULE, 3 * MODULE, 0.6 * MODULE)
    );
  }).join('');
}

function modulesPath(value: string): string {
  const qr = qrcode(QR_VERSION, QR_ERROR_CORRECTION);
  qr.addData(value, 'Byte');
  qr.make();

  let path = '';
  for (let row = 0; row < QR_MODULES; row++) {
    for (let col = 0; col < QR_MODULES; col++) {
      if (isFinder(row, col) || !qr.isDark(row, col)) continue;
      let run = 1;
      while (col + run < QR_MODULES && !isFinder(row, col + run) && qr.isDark(row, col + run)) run++;
      path += `M${QR_ORIGIN + col * MODULE} ${QR_ORIGIN + row * MODULE}h${run * MODULE}v${MODULE}h${-run * MODULE}z`;
      col += run;
    }
  }
  return path;
}

export function buildStickerSvg(options: StickerOptions, font: Font | null): string {
  const theme = THEMES.find((t) => t.id === options.theme) ?? THEMES[0];
  const tracking = FONTS.find((f) => f.id === options.font)?.tracking ?? 0;
  const ready = isValidPhone(options.phone);

  const qr = ready
    ? `<path fill="${theme.qr}" shape-rendering="crispEdges" d="${modulesPath(phoneToTelUri(options.phone))}"/>` +
      `<path fill="${theme.qr}" fill-rule="evenodd" d="${findersPath()}"/>`
    : `<path fill="#D5DAE1" fill-rule="evenodd" d="${findersPath()}"/>`;

  const lettering = font ? letterText(options.text, font, tracking, TEXT_BOX) : '';

  // Kullanıcı metni SVG'ye yalnızca harf çizimi olarak girer, ham metin olarak asla.
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PRINT_WIDTH_MM}mm" height="${PRINT_HEIGHT_MM}mm" viewBox="0 0 ${STICKER_WIDTH} ${STICKER_HEIGHT}">` +
    (ready ? `<title>QR etiket +90 ${formatPhone(options.phone)}</title>` : '') +
    `<rect x="${BORDER / 2}" y="${BORDER / 2}" width="${STICKER_WIDTH - BORDER}" height="${STICKER_HEIGHT - BORDER}" rx="${CORNER - BORDER / 2}" fill="${theme.background}" stroke="${theme.border}" stroke-width="${BORDER}"/>` +
    `<rect x="${PANEL_INSET}" y="${PANEL_INSET}" width="${PANEL_SIZE}" height="${PANEL_SIZE}" rx="${CORNER - PANEL_INSET}" fill="#FFFFFF"/>` +
    qr +
    (lettering ? `<path fill="${theme.text}" d="${lettering}"/>` : '') +
    `</svg>`
  );
}
