import type { LinkType, SocialPlatform, StickerData } from './types';

interface Platform {
  id: SocialPlatform;
  name: string;
  /** İlki QR'a yazılır, diğerleri yapıştırılan bağlantılarda tanınır. */
  hosts: string[];
  /** Kullanıcı adından önce gelen yol. */
  prefix: string;
}

export const PLATFORMS: Platform[] = [
  { id: 'instagram', name: 'Instagram', hosts: ['instagram.com'], prefix: '/' },
  { id: 'x', name: 'X', hosts: ['x.com', 'twitter.com'], prefix: '/' },
  { id: 'tiktok', name: 'TikTok', hosts: ['tiktok.com'], prefix: '/@' },
  { id: 'youtube', name: 'YouTube', hosts: ['youtube.com', 'youtu.be'], prefix: '/@' },
  { id: 'facebook', name: 'Facebook', hosts: ['facebook.com', 'fb.com'], prefix: '/' },
  { id: 'linkedin', name: 'LinkedIn', hosts: ['linkedin.com'], prefix: '/in/' },
];

/** Yalnızca http(s) adreslerini kabul eder; "site.com" yazılırsa https ekler. */
function parseWebUrl(input: string): URL | null {
  const text = input.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return null;
    // "site" ya da "site." gibi yarım adresler elensin
    return /\.[a-z][a-z\d-]+$/i.test(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

/** Sondaki tek "/" gereksizdir; kısa adres daha seyrek, kolay okunan QR demektir. */
const urlToText = (url: URL) => (url.pathname === '/' && !url.search && !url.hash ? url.origin : url.href);

function socialUrl(platformId: SocialPlatform, input: string): string | null {
  const platform = PLATFORMS.find((p) => p.id === platformId)!;
  const text = input.trim();

  // Profil bağlantısı yapıştırıldıysa olduğu gibi kullan, takip parametrelerini at
  if (text.includes('/')) {
    const url = parseWebUrl(text);
    if (!url || url.pathname === '/') return null;
    const host = url.hostname.replace(/^(www|m|mobile|[a-z]{2})\./, '');
    if (!platform.hosts.includes(host)) return null;
    const id = url.searchParams.get('id');
    const query = platform.id === 'facebook' && id ? `?id=${encodeURIComponent(id)}` : '';
    return `https://${host}${url.pathname.replace(/\/+$/, '')}${query}`;
  }

  const username = text.replace(/^@/, '');
  if (!/^[\p{L}\p{N}._-]+$/u.test(username)) return null;
  return `https://${platform.hosts[0]}${platform.prefix}${encodeURIComponent(username)}`;
}

/** QR'a yazılacak içerik; bilgi eksik ya da geçersizse null. */
export function buildQrValue(data: StickerData): string | null {
  switch (data.linkType) {
    case 'web': {
      const url = parseWebUrl(data.website);
      return url && urlToText(url);
    }
    case 'social':
      return socialUrl(data.platform, data.username);
    default:
      return data.phoneNumber.length === 10 ? `tel:+90${data.phoneNumber}` : null;
  }
}

export const MISSING_CONTENT_MESSAGE: Record<LinkType, string> = {
  phone: 'Önce telefon numaranı 10 haneli olarak yaz.',
  web: 'Önce geçerli bir web adresi yaz. Örn: siteadi.com',
  social: 'Önce kullanıcı adını ya da seçtiğin platformdaki profil bağlantını yaz.',
};
