/** Etiketin baskıdaki uzun kenarı. Kısa kenar orandan gelir: ~6,7 cm. */
export const PRINT_HEIGHT_CM = 10;

function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

/** PNG'ye baskı ölçüsünü (pHYs bloğu) yazar; piksellere dokunmaz. */
export async function withPrintSize(pngDataUrl: string, heightCm: number): Promise<Blob> {
  const png = new Uint8Array(await (await fetch(pngDataUrl)).arrayBuffer());
  const view = new DataView(png.buffer);
  const pixelsPerMeter = Math.round(view.getUint32(20) / (heightCm / 100)); // 20: IHDR içindeki yükseklik

  const phys = new Uint8Array(21);
  const physView = new DataView(phys.buffer);
  physView.setUint32(0, 9); // veri uzunluğu
  phys.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  physView.setUint32(8, pixelsPerMeter);
  physView.setUint32(12, pixelsPerMeter);
  phys[16] = 1; // birim: metre
  physView.setUint32(17, crc32(phys.subarray(4, 17)));

  // İmza (8) ve IHDR (25) başta kalır. Tarayıcı kendi pHYs'ini yazdıysa atılır, dosyada tek olmalı
  const parts: Uint8Array<ArrayBuffer>[] = [png.subarray(0, 33), phys];
  for (let start = 33; start < png.length; ) {
    const end = start + 12 + view.getUint32(start);
    const type = String.fromCharCode(...png.subarray(start + 4, start + 8));
    if (type !== 'pHYs') parts.push(png.subarray(start, end));
    start = end;
  }
  return new Blob(parts, { type: 'image/png' });
}
