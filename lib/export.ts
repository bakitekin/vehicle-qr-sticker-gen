import { STICKER_HEIGHT, STICKER_WIDTH } from './sticker.ts';

/** 2400×3600 px: 8×12 cm baskıda yaklaşık 760 dpi. */
const PNG_SCALE = 3;

export async function svgToPng(svg: string): Promise<Blob> {
  const width = STICKER_WIDTH * PNG_SCALE;
  const height = STICKER_HEIGHT * PNG_SCALE;
  // Tarayıcı vektörü doğrudan hedef boyutta çizsin, sonradan büyütmesin.
  const sized = svg.replace(/width="[^"]+" height="[^"]+"/, `width="${width}" height="${height}"`);
  const url = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas kullanılamıyor');
    context.drawImage(image, 0, 0, width, height);

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG oluşturulamadı'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Safari indirmeyi eşzamansız başlatır; adresi hemen geri almak indirmeyi iptal eder.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
