import { useEffect, useState } from 'react';
import type { Font } from 'opentype.js';
import { FONTS, type FontId } from './options.ts';

const cache = new Map<FontId, Promise<Font>>();

function loadFont(id: FontId): Promise<Font> {
  const cached = cache.get(id);
  if (cached) return cached;

  const file = FONTS.find((font) => font.id === id)!.file;
  const promise = Promise.all([
    import('opentype.js'),
    fetch(`/fonts/${file}`).then((response) => {
      if (!response.ok) throw new Error(`Font yüklenemedi: ${response.status}`);
      return response.arrayBuffer();
    }),
  ]).then(([{ parse }, buffer]) => parse(buffer));
  // Başarısız istek önbellekte kalmasın ki yeniden denenebilsin.
  promise.catch(() => cache.delete(id));
  cache.set(id, promise);
  return promise;
}

/** Yeni yazı stili yüklenirken öncekini döndürür; önizleme boşalmaz. */
export function useStickerFont(id: FontId) {
  const [loaded, setLoaded] = useState<{ id: FontId; font: Font } | null>(null);
  const [failedId, setFailedId] = useState<FontId | null>(null);

  useEffect(() => {
    let active = true;
    setFailedId(null);
    loadFont(id).then(
      (font) => active && setLoaded({ id, font }),
      () => active && setFailedId(id),
    );
    return () => {
      active = false;
    };
  }, [id]);

  return { font: loaded?.font ?? null, ready: loaded?.id === id, failed: failedId === id };
}
