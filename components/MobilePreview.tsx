import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Download, X } from 'lucide-react';
import { StickerData } from '../types';

const StickerPreview = dynamic(() => import('./StickerPreview'), { ssr: false });

// StickerPreview'ün scale={1.1} iken kapladığı alan (px)
const STICKER_WIDTH = 274 * 1.1;
const STICKER_HEIGHT = 410 * 1.1;
const THUMB_ZOOM = 0.125;

/** Etiketi yeniden dizmeden, olduğu gibi büyütüp küçültür. */
const ZoomedSticker: React.FC<{ data: StickerData; zoom: number }> = ({ data, zoom }) => (
  <div className="shrink-0" style={{ width: STICKER_WIDTH * zoom, height: STICKER_HEIGHT * zoom }}>
    <div className="origin-top-left" style={{ width: STICKER_WIDTH, transform: `scale(${zoom})` }}>
      <StickerPreview data={data} scale={1.1} />
    </div>
  </div>
);

interface MobilePreviewProps {
  data: StickerData;
  onDownload: () => void;
}

/** Mobilde altta duran çubuk ve tam ekran önizleme. */
const MobilePreview: React.FC<MobilePreviewProps> = ({ data, onDownload }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    // Kenar boşlukları, kapatma ve indirme düğmeleri için yer bırak
    const fit = () =>
      setZoom(
        Math.max(0.3, Math.min(1.5, (window.innerWidth - 48) / STICKER_WIDTH, (window.innerHeight - 208) / STICKER_HEIGHT)),
      );
    fit();
    window.addEventListener('resize', fit);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('resize', fit);
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const show = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-md border-t border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={show}
            className="flex items-center gap-3 pr-4 rounded-xl font-bold text-gray-700 active:scale-95 transition-transform"
          >
            <span aria-hidden="true" className="pointer-events-none">
              <ZoomedSticker data={data} zoom={THUMB_ZOOM} />
            </span>
            Önizle
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="flex-1 h-14 flex items-center justify-center gap-2 bg-gray-900 text-white font-bold rounded-2xl active:scale-95 transition-transform"
          >
            <Download className="w-5 h-5" />
            STICKER'I İNDİR
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Etiket önizlemesi"
        onClose={() => setOpen(false)}
        className="m-0 w-full max-w-none h-dvh max-h-none bg-[#F0F2F5] text-gray-800 outline-none backdrop:bg-black/50"
      >
        {open && (
          <div className="h-full flex flex-col items-center justify-between px-6 py-4">
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Önizlemeyi kapat"
              className="self-end w-11 h-11 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-700 active:scale-95 transition-transform"
            >
              <X className="w-5 h-5" />
            </button>
            {/* Boşluğa dokununca kapanır */}
            <div className="flex-1 w-full flex items-center justify-center" onClick={close}>
              <div className="drop-shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <ZoomedSticker data={data} zoom={zoom} />
              </div>
            </div>
            <button
              type="button"
              onClick={onDownload}
              className="w-full max-w-lg h-14 flex items-center justify-center gap-2 bg-gray-900 text-white font-bold rounded-2xl active:scale-95 transition-transform"
            >
              <Download className="w-5 h-5" />
              STICKER'I İNDİR
            </button>
          </div>
        )}
      </dialog>
    </>
  );
};

export default MobilePreview;
