import React from 'react';
import { AtSign, Globe, Smartphone } from 'lucide-react';
import { LinkType, PRESET_MESSAGES, StickerData } from '../types';
import { buildQrValue, MISSING_CONTENT_MESSAGE, PLATFORMS } from '../qrContent';

interface QrContentFieldProps {
  data: StickerData;
  onChange: (key: keyof StickerData, value: string) => void;
}

const LINK_TYPES: { id: LinkType; name: string }[] = [
  { id: 'phone', name: 'Telefon' },
  { id: 'web', name: 'Web sitesi' },
  { id: 'social', name: 'Sosyal medya' },
];

const LABEL = 'flex items-center gap-2 text-sm font-bold text-gray-700 mb-3';
const PREFIX =
  'absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xl select-none pointer-events-none group-focus-within:text-blue-600 transition-colors z-30';
const INPUT =
  'w-full pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-medium placeholder:text-gray-300 relative z-20 touch-manipulation';
const INPUT_STYLE: React.CSSProperties = { WebkitAppearance: 'none', WebkitTapHighlightColor: 'transparent' };

/** Adresi okunur gösterir; "%zz" gibi çözülemeyen adresler olduğu gibi kalır. */
function readableLink(url: string): string {
  let text = url;
  try {
    text = decodeURI(url);
  } catch {}
  return text.replace(/^https:\/\//, '');
}

/** Etiketin QR'ı neyi açsın: telefon, web sitesi ya da sosyal medya profili. */
const QrContentField: React.FC<QrContentFieldProps> = ({ data, onChange }) => {
  const { linkType } = data;

  const selectType = (type: LinkType) => {
    if (type === linkType) return;
    onChange('linkType', type);
    // Hazır yazı yeni türe uysun; kullanıcının kendi yazdığı metne dokunma
    if (PRESET_MESSAGES[linkType].includes(data.bodyText)) onChange('bodyText', PRESET_MESSAGES[type][0]);
  };

  const typed = linkType === 'web' ? data.website : data.username;
  const qrValue = buildQrValue(data);

  return (
    <div className="mb-8 relative z-10">
      <div role="group" aria-label="QR kod neyi açsın" className="flex p-1 mb-6 bg-gray-100 rounded-2xl">
        {LINK_TYPES.map((type) => (
          <button
            key={type.id}
            type="button"
            aria-pressed={linkType === type.id}
            onClick={() => selectType(type.id)}
            className={`flex-auto h-11 px-1 rounded-xl text-xs min-[380px]:text-sm font-bold whitespace-nowrap transition-colors ${
              linkType === type.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {type.name}
          </button>
        ))}
      </div>

      {linkType === 'phone' && (
        <>
          <label htmlFor="qr-phone" className={LABEL}>
            <Smartphone className="w-4 h-4 text-blue-600" />
            TELEFON NUMARASI
          </label>
          <div className="relative group">
            <span className={PREFIX}>+90</span>
            <input
              id="qr-phone"
              type="tel"
              inputMode="numeric"
              value={data.phoneNumber}
              onChange={(e) => {
                // +90 QR'a ayrıca eklenir; başa yazılan 0 ve 90 numaraya karışmasın
                let val = e.target.value.replace(/[^0-9]/g, '').replace(/^0+/, '');
                if (val.length > 10 && val.startsWith('90')) {
                  val = val.slice(2).replace(/^0+/, '');
                }
                if (val.length > 10) {
                  return;
                }
                onChange('phoneNumber', val);
              }}
              placeholder="5321234567"
              className={`${INPUT} pl-[4.25rem] font-mono text-xl tracking-wide`}
              style={INPUT_STYLE}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2 px-1">Örn: 5321234567 (+90 otomatik eklenir)</p>
        </>
      )}

      {linkType === 'web' && (
        <>
          <label htmlFor="qr-website" className={LABEL}>
            <Globe className="w-4 h-4 text-blue-600" />
            WEB SİTESİ
          </label>
          <input
            id="qr-website"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={200}
            value={data.website}
            onChange={(e) => onChange('website', e.target.value)}
            placeholder="siteadi.com"
            aria-describedby="qr-link-hint"
            className={`${INPUT} pl-4 text-lg`}
            style={INPUT_STYLE}
          />
        </>
      )}

      {linkType === 'social' && (
        <>
          <label htmlFor="qr-username" className={LABEL}>
            <AtSign className="w-4 h-4 text-blue-600" />
            SOSYAL MEDYA
          </label>
          <div role="group" aria-label="Platform" className="grid grid-cols-3 gap-2 mb-3">
            {PLATFORMS.map((platform) => (
              <button
                key={platform.id}
                type="button"
                aria-pressed={data.platform === platform.id}
                onClick={() => onChange('platform', platform.id)}
                className={`h-10 rounded-xl text-xs font-bold transition-colors ${
                  data.platform === platform.id ? 'bg-gray-900 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >
                {platform.name}
              </button>
            ))}
          </div>
          <div className="relative group">
            <span className={PREFIX}>@</span>
            <input
              id="qr-username"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={200}
              value={data.username}
              onChange={(e) => onChange('username', e.target.value.replace(/^\s*@/, ''))}
              placeholder="kullaniciadi"
              aria-describedby="qr-link-hint"
              className={`${INPUT} pl-11 text-lg`}
              style={INPUT_STYLE}
            />
          </div>
        </>
      )}

      {linkType !== 'phone' && (
        <p id="qr-link-hint" aria-live="polite" className="text-xs text-gray-500 mt-2 px-1 break-all">
          {qrValue ? (
            <>
              QR şunu açar: <span className="font-bold text-gray-700">{readableLink(qrValue)}</span>
            </>
          ) : typed.trim() ? (
            MISSING_CONTENT_MESSAGE[linkType]
          ) : linkType === 'web' ? (
            'Adresini yaz ya da yapıştır.'
          ) : (
            'Kullanıcı adını yaz ya da profil bağlantını yapıştır.'
          )}
        </p>
      )}
    </div>
  );
};

export default QrContentField;
