import { useMemo, useRef, useState } from 'react';
import ChoiceGroup from './components/ChoiceGroup';
import PhoneField from './components/PhoneField';
import { downloadBlob, svgToPng } from './lib/export';
import { prepareText } from './lib/lettering';
import {
  DEFAULT_OPTIONS,
  FONTS,
  MAX_TEXT_LENGTH,
  PRESET_MESSAGES,
  THEMES,
  type FontId,
  type StickerOptions,
  type ThemeId,
} from './lib/options';
import { isValidPhone } from './lib/phone';
import { buildStickerSvg } from './lib/sticker';
import { useStickerFont } from './lib/useStickerFont';

type Format = 'png' | 'svg';

export default function App() {
  const [options, setOptions] = useState<StickerOptions>(DEFAULT_OPTIONS);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const phoneRef = useRef<HTMLInputElement>(null);

  const { font, ready: fontReady, failed: fontFailed } = useStickerFont(options.font);
  const svg = useMemo(() => buildStickerSvg(options, font), [options, font]);

  const droppedCharacters = useMemo(() => {
    if (!font) return false;
    const kept = prepareText(options.text, font).join('');
    return kept.length < options.text.toLocaleUpperCase('tr-TR').replace(/\s/g, '').length;
  }, [options.text, font]);

  const update = (patch: Partial<StickerOptions>) => setOptions((current) => ({ ...current, ...patch }));

  const handleDownload = async (format: Format) => {
    if (!isValidPhone(options.phone)) {
      setPhoneError(
        options.phone.length < 10
          ? 'Numarayı 10 hane olarak yaz: 555 123 45 67'
          : 'Bu numara geçerli değil. Alan kodunu kontrol et.',
      );
      phoneRef.current?.focus();
      return;
    }
    setExportError(null);
    setExporting(true);
    try {
      const blob = format === 'png' ? await svgToPng(svg) : new Blob([svg], { type: 'image/svg+xml' });
      downloadBlob(blob, `arac-qr-etiket.${format}`);
    } catch (error) {
      console.error(error);
      setExportError('Dosya oluşturulamadı. Tekrar dene ya da diğer biçimi indir.');
    } finally {
      setExporting(false);
    }
  };

  const downloadDisabled = exporting || !fontReady;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section
        aria-label="Önizleme"
        className="flex items-center justify-center bg-glass px-6 py-8 lg:sticky lg:top-0 lg:order-2 lg:h-screen lg:py-12"
      >
        <div
          role="img"
          aria-label={
            isValidPhone(options.phone)
              ? `Etiket önizlemesi: ${options.text}`
              : 'Etiket önizlemesi. QR kod, numaranı yazınca oluşur.'
          }
          className="sticker"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </section>

      <main className="mx-auto w-full max-w-xl px-5 py-10 sm:px-8 lg:order-1 lg:py-14">
        <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">Araç camı için QR etiket</h1>
        <p className="mt-4 max-w-md text-lg text-muted">
          Numaranı yaz, etiketi indir, camına yapıştır. Kodu okutan kişi seni doğrudan arar.
        </p>

        <form
          className="mt-10 space-y-9"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!downloadDisabled) void handleDownload('png');
          }}
        >
          <PhoneField
            ref={phoneRef}
            value={options.phone}
            error={phoneError}
            onChange={(phone) => {
              setPhoneError(null);
              update({ phone });
            }}
          />

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="text" className="text-lg font-bold">
                Etiket yazısı
              </label>
              <span className="text-sm tabular-nums text-muted">
                {options.text.length}/{MAX_TEXT_LENGTH}
              </span>
            </div>
            <textarea
              id="text"
              rows={2}
              maxLength={MAX_TEXT_LENGTH}
              value={options.text}
              onChange={(event) => update({ text: event.target.value })}
              aria-describedby={droppedCharacters ? 'text-hint' : undefined}
              className="mt-3 block w-full resize-none rounded-md border border-line bg-white px-4 py-3 text-lg"
            />
            {droppedCharacters && (
              <p id="text-hint" className="mt-2 text-muted">
                Emoji ve bazı semboller etikette yer almaz.
              </p>
            )}
            <ul className="mt-3 divide-y divide-line border-y border-line" aria-label="Hazır yazılar">
              {PRESET_MESSAGES.map((message) => (
                <li key={message}>
                  <button
                    type="button"
                    aria-pressed={options.text === message}
                    onClick={() => update({ text: message })}
                    className="w-full py-2.5 text-left text-muted hover:text-ink aria-pressed:font-bold aria-pressed:text-ink"
                  >
                    {message}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ChoiceGroup<FontId>
              legend="Yazı stili"
              name="font"
              value={options.font}
              options={FONTS}
              onChange={(id) => update({ font: id })}
              renderSample={(id) => (
                <span aria-hidden className="text-3xl leading-none" style={{ fontFamily: `sticker-${id}` }}>
                  Ağ
                </span>
              )}
            />
            {fontFailed && (
              <p role="alert" className="mt-2 font-semibold text-alert">
                Bu yazı stili yüklenemedi. Bağlantını kontrol et ya da başka bir stil seç.
              </p>
            )}
          </div>

          <ChoiceGroup<ThemeId>
            legend="Renk"
            name="theme"
            value={options.theme}
            options={THEMES}
            onChange={(id) => update({ theme: id })}
            renderSample={(id) => {
              const theme = THEMES.find((item) => item.id === id)!;
              return (
                <span
                  aria-hidden
                  className="h-full w-full border-[5px]"
                  style={{ background: theme.background, borderColor: theme.border }}
                />
              );
            }}
          />

          <div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={downloadDisabled}
                className="flex-1 rounded-md bg-plate px-6 py-4 text-lg font-bold text-white hover:bg-plate-dark disabled:opacity-50"
              >
                {exporting ? 'Hazırlanıyor…' : 'PNG indir'}
              </button>
              <button
                type="button"
                disabled={downloadDisabled}
                onClick={() => void handleDownload('svg')}
                className="rounded-md border-2 border-ink px-6 py-4 text-lg font-bold hover:bg-ink hover:text-white disabled:opacity-50"
              >
                SVG indir
              </button>
            </div>
            {exportError && (
              <p role="alert" className="mt-3 font-semibold text-alert">
                {exportError}
              </p>
            )}
            <p className="mt-3 text-muted">
              8 × 12 cm basılacak şekilde hazırlanır. Matbaaya SVG gönder, evde bastıracaksan PNG yeterli. Yapıştırmadan
              önce kodu telefonunla bir kez okut.
            </p>
          </div>
        </form>

        <footer className="mt-14 text-muted">
          Yapan:{' '}
          <a
            href="https://x.com/Fx_SoldieRR"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-ink underline underline-offset-4"
          >
            Baki Tekin
          </a>
        </footer>
      </main>
    </div>
  );
}
