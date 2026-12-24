import React, { forwardRef, useLayoutEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { StickerData } from '../types';
import { ROUNDED_FONT } from '../roundedFont';
import { buildQrValue } from '../qrContent';
import { AtSign, Globe, Smartphone } from 'lucide-react';

// Etiket ölçüleri (scale ile çarpılır). QR'ın yeri sabittir; yazı kendi alanına sığana kadar küçülür.
const QR_TOP = 12.5;
const TEXT_GAP = 13;
const TEXT_HEIGHT = 108;
const TEXT_SIZE = 24;
/** Uzun bir kelime buna kadar küçülür, yine sığmazsa bölünür. */
const WORD_BREAK_SIZE = 14;
const MIN_TEXT_SIZE = 5;
/** Yuvarlak fontun harfleri aynı puntoda daha küçüktür; düz yazıyla aynı boyda görünsün. */
const ROUNDED_RATIO = 1.13;

interface StickerPreviewProps {
  data: StickerData;
  scale?: number;
}

const StickerPreview = forwardRef<HTMLDivElement, StickerPreviewProps>(({ data, scale = 1 }, ref) => {
  const { linkType, bodyText, theme, textStyle } = data;
  
  const qrValue = buildQrValue(data);
  const PlaceholderIcon = { phone: Smartphone, web: Globe, social: AtSign }[linkType];

  const getThemeStyles = () => {
    switch (theme) {
      case 'modern':
        return {
          container: 'bg-black',
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#000000',
          border: ''
        };
      case 'minimal':
        return {
          container: 'bg-white',
          content: 'text-neutral-900',
          qrContainer: 'bg-neutral-100',
          qrColor: '#000000',
          border: 'border-[8px] border-neutral-100'
        };
      case 'navy':
        return {
          container: 'bg-blue-600',
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#2563eb',
          border: ''
        };
      case 'ultra':
        return {
          container: 'bg-orange-500', // Cam için parlak turuncu
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#000000', // Siyah QR kodu en iyi okunabilirlik için
          border: ''
        };
      case 'red':
        return {
          container: 'bg-red-600',
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#000000',
          border: ''
        };
      case 'green':
        return {
          container: 'bg-green-700',
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#000000',
          border: ''
        };
      case 'purple':
        return {
          container: 'bg-purple-700',
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#000000',
          border: ''
        };
      case 'pink':
        return {
          container: 'bg-pink-600',
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#000000',
          border: ''
        };
      case 'teal':
        return {
          container: 'bg-teal-700',
          content: 'text-white',
          qrContainer: 'bg-white',
          qrColor: '#000000',
          border: ''
        };
      case 'classic':
      default:
        return {
          container: 'bg-[#FFD600]', // Taxi yellow
          content: 'text-black',
          qrContainer: 'bg-white',
          qrColor: '#000000',
          border: 'border-[8px] border-black'
        };
    }
  };

  const styles = getThemeStyles();
  const borderWidth = styles.border ? 8 : 0;

  // Yazıyı alanına sığdır; ekrana çizilmeden önce çalışır, titreme olmaz
  const textRef = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const text = textRef.current;
    const box = text?.parentElement;
    if (!text || !box) return;

    const fit = () => {
      let size = TEXT_SIZE;
      const apply = () => {
        text.style.fontSize = `${size * scale * (textStyle === 'rounded' ? ROUNDED_RATIO : 1)}px`;
      };
      text.style.overflowWrap = 'normal';
      apply();
      while (size > WORD_BREAK_SIZE && (text.scrollWidth > box.clientWidth || text.offsetHeight > box.clientHeight)) {
        size -= 0.5;
        apply();
      }
      text.style.overflowWrap = 'anywhere';
      while (size > MIN_TEXT_SIZE && text.offsetHeight > box.clientHeight) {
        size -= 0.5;
        apply();
      }
    };
    fit();

    // Gizliyken ölçülemez; görünür olunca yeniden sığdır
    const observer = new ResizeObserver(fit);
    observer.observe(box);

    // Yuvarlak font sonradan yüklenirse harf genişlikleri değişir, yeniden sığdır
    let active = true;
    if (textStyle === 'rounded') {
      document.fonts.load(`900 24px "${ROUNDED_FONT}"`).then(() => active && fit(), () => {});
    }
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [bodyText, scale, theme, textStyle]);

  return (
    <div 
      ref={ref}
      className={`relative flex flex-col items-center px-6 overflow-hidden ${styles.container} ${styles.border} rounded-[3rem]`}
      style={{
        width: `${274 * scale}px`,
        height: `${410 * scale}px`,
        paddingTop: `${QR_TOP * scale - borderWidth}px`,
      }}
    >
      {/* Decorative Top Shine for 'Creative' look (only visible on dark themes) */}
      {(theme === 'modern' || theme === 'navy' || theme === 'ultra') && (
        <div className="absolute top-10 inset-x-0 h-40 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
      )}

      {/* Hero QR Section - Maximized Size */}
      <div className="relative z-10 shrink-0 flex items-center justify-center">
        {/* The visual container for the QR */}
        <div className={`${styles.qrContainer} p-4 rounded-[2rem] shadow-sm`}>
          <QRCodeCanvas
            value={qrValue ?? 'https://google.com'} // Boşken üstü örtülü bir taslak görünür
            size={215 * scale} // Increased size significantly
            level={qrValue && qrValue.length > 44 ? 'M' : 'H'} // Uzun adreste kareler fazla küçülmesin
            bgColor={theme === 'minimal' ? '#f5f5f5' : '#FFFFFF'}
            fgColor={styles.qrColor}
            includeMargin={false}
          />
        </div>

        {!qrValue && (
          <div className="absolute inset-0 flex items-center justify-center rounded-[2rem] bg-black/50 backdrop-blur-[2px]">
            <PlaceholderIcon className="w-12 h-12 text-white animate-pulse" />
          </div>
        )}
      </div>

      {/* Footer Text */}
      <div
        className="relative z-10 w-full shrink-0 flex items-center justify-center"
        style={{ marginTop: `${TEXT_GAP * scale}px`, height: `${TEXT_HEIGHT * scale}px` }}
      >
        <p 
          ref={textRef}
          className={`max-w-full font-black text-center leading-tight uppercase ${styles.content} opacity-90`}
          style={textStyle === 'rounded' ? { fontFamily: `"${ROUNDED_FONT}", ui-sans-serif, system-ui, sans-serif`, lineHeight: 1.25 / ROUNDED_RATIO } : undefined}
        >
          {bodyText}
        </p>
      </div>
    </div>
  );
});

StickerPreview.displayName = 'StickerPreview';

export default StickerPreview;