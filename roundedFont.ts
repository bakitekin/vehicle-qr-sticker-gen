/** styles/globals.css içindeki @font-face ile aynı ad ve dosya. */
export const ROUNDED_FONT = 'Baloo 2 Sticker';
const ROUNDED_FONT_URL = '/fonts/baloo2-extrabold.ttf';

/** İndirilen PNG sayfadaki fontlara erişemez; font görselin içine gömülür. */
export async function roundedFontCSS(): Promise<string> {
  const response = await fetch(ROUNDED_FONT_URL);
  if (!response.ok) throw new Error(`Yazı tipi yüklenemedi (${response.status})`);
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  return `@font-face{font-family:"${ROUNDED_FONT}";font-weight:900;src:url("${dataUrl}") format("truetype")}`;
}
