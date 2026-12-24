export type StickerTheme = 'classic' | 'modern' | 'minimal' | 'navy' | 'ultra' | 'red' | 'green' | 'purple' | 'pink' | 'teal';
export type TextStyle = 'normal' | 'rounded';

/** QR kodun açacağı şey. */
export type LinkType = 'phone' | 'web' | 'social';
export type SocialPlatform = 'instagram' | 'x' | 'tiktok' | 'youtube' | 'facebook' | 'linkedin';

export interface StickerData {
  linkType: LinkType;
  phoneNumber: string;
  website: string;
  platform: SocialPlatform;
  /** Kullanıcı adı ya da yapıştırılmış profil bağlantısı. */
  username: string;
  headerText: string;
  bodyText: string;
  theme: StickerTheme;
  textStyle: TextStyle;
}

export const PRESET_MESSAGES: Record<LinkType, string[]> = {
  phone: [
    "ARAÇ SAHİBİNE ULAŞMAK İÇİN OKUTUN",
    "YANLIŞ PARK ETTİYSEM LÜTFEN ARAYIN",
    "ACİL DURUMDA ULAŞMAK İÇİN OKUTUN",
    "KISA SÜRELİ PARK ETTİM, HEMEN GELİYORUM"
  ],
  web: [
    "WEB SİTEMİ ZİYARET EDİN",
    "DETAYLI BİLGİ İÇİN OKUTUN",
    "BİZE ULAŞMAK İÇİN OKUTUN"
  ],
  social: [
    "BENİ TAKİP EDİN",
    "PROFİLİME GÖZ ATIN",
    "TAKİP ETMEK İÇİN OKUTUN"
  ]
};

export const DEFAULT_STICKER_DATA: StickerData = {
  linkType: 'phone',
  phoneNumber: '',
  website: '',
  platform: 'instagram',
  username: '',
  headerText: 'İLETİŞİM',
  bodyText: 'ARAÇ SAHİBİNE ULAŞMAK İÇİN OKUTUN',
  theme: 'classic',
  textStyle: 'normal'
};