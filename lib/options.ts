export type ThemeId = 'classic' | 'modern' | 'navy' | 'minimal' | 'ultra';
export type FontId = 'tabela' | 'afis' | 'blok' | 'yuvarlak' | 'spor';

export interface Theme {
  id: ThemeId;
  name: string;
  background: string;
  border: string;
  text: string;
  /** QR her zaman beyaz panel üzerinde durur; bu renk koyu kalmalı. */
  qr: string;
}

export const THEMES: Theme[] = [
  { id: 'classic', name: 'Klasik', background: '#FFD100', border: '#000000', text: '#000000', qr: '#000000' },
  { id: 'modern', name: 'Koyu', background: '#000000', border: '#000000', text: '#FFFFFF', qr: '#000000' },
  { id: 'navy', name: 'Mavi', background: '#0B3FA8', border: '#0B3FA8', text: '#FFFFFF', qr: '#0A2F7D' },
  { id: 'minimal', name: 'Beyaz', background: '#FFFFFF', border: '#C9CED6', text: '#16191F', qr: '#000000' },
  { id: 'ultra', name: 'Ultra', background: '#FF6A00', border: '#FF6A00', text: '#000000', qr: '#000000' },
];

export interface StickerFont {
  id: FontId;
  name: string;
  file: string;
  /** Harf arası, em cinsinden. */
  tracking: number;
}

export const FONTS: StickerFont[] = [
  { id: 'tabela', name: 'Tabela', file: 'overpass-black.ttf', tracking: 0 },
  { id: 'afis', name: 'Afiş', file: 'anton.ttf', tracking: 0.012 },
  { id: 'blok', name: 'Blok', file: 'archivo-black.ttf', tracking: -0.015 },
  { id: 'yuvarlak', name: 'Yuvarlak', file: 'baloo2-extrabold.ttf', tracking: 0 },
  { id: 'spor', name: 'Spor', file: 'chakra-petch-bold.ttf', tracking: 0 },
];

export const PRESET_MESSAGES = [
  'Araç sahibine ulaşmak için okutun',
  'Yanlış park ettiysem lütfen arayın',
  'Acil durumda ulaşmak için okutun',
  'Kısa süreli park ettim, hemen geliyorum',
];

export const MAX_TEXT_LENGTH = 80;

export interface StickerOptions {
  /** 10 haneli ulusal numara; eksikse QR yerine okutulamayan bir taslak çizilir. */
  phone: string;
  text: string;
  theme: ThemeId;
  font: FontId;
}

export const DEFAULT_OPTIONS: StickerOptions = {
  phone: '',
  text: PRESET_MESSAGES[0],
  theme: 'classic',
  font: 'tabela',
};
