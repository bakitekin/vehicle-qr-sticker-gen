/**
 * Yazılan ya da yapıştırılan numarayı 10 haneli ulusal biçime indirger:
 * "+90 555 123 45 67", "0090555…", "0555…" ve "555…" aynı sonucu verir.
 */
export function normalizePhone(input: string): string {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  // Türkiye'de alan kodları 90 ile başlamaz; baştaki 90 her zaman ülke kodudur.
  if (digits.startsWith('90')) digits = digits.slice(2);
  return digits.replace(/^0+/, '').slice(0, 10);
}

/** 5551234567 → "555 123 45 67" */
export function formatPhone(national: string): string {
  return [national.slice(0, 3), national.slice(3, 6), national.slice(6, 8), national.slice(8, 10)]
    .filter(Boolean)
    .join(' ');
}

export function isValidPhone(national: string): boolean {
  return /^[2-58]\d{9}$/.test(national);
}

/** Ülke kodu şart: "+90" olmadan yabancı hatlar numarayı arayamaz. */
export function phoneToTelUri(national: string): string {
  return `tel:+90${national}`;
}
