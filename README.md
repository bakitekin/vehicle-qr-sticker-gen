# QR Oto Sticker Generator

Telefon numaranı QR koda çevirip araç camı için baskıya hazır etiket üreten web uygulaması. Kodu okutan kişi seni doğrudan arar. Numara tarayıcıdan çıkmaz, sunucuya gönderilmez.

![Uygulama arayüzü](./assets/app-interface.png)

## Özellikler

- **5 renk teması**: Klasik, Koyu, Mavi, Beyaz, Ultra
- **5 yazı stili**: Tabela, Afiş, Blok, Yuvarlak, Spor
- **Kendiliğinden sığan yazı**: Satırlar ve punto metne göre ayarlanır, QR kodun yeri ve boyutu hiç değişmez
- **PNG ve SVG çıktı**: 2400 × 3600 px PNG ya da 8 × 12 cm vektör SVG
- **Numara denetimi**: `0555…`, `+90 555…` gibi biçimler tanınır, eksik numarayla etiket indirilemez

| Klasik | Koyu | Mavi | Beyaz | Ultra |
| --- | --- | --- | --- | --- |
| ![Klasik](./assets/classic-theme.png) | ![Koyu](./assets/modern-theme.png) | ![Mavi](./assets/navy-theme.png) | ![Beyaz](./assets/minimal-theme.png) | ![Ultra](./assets/ultra-theme.png) |

## Kurulum

Node.js 24 gerekir.

```bash
npm install
npm run dev
```

Uygulama `http://localhost:3000` adresinde açılır.

| Komut | İşlev |
| --- | --- |
| `npm run build` | Üretim derlemesi |
| `npm test` | Her tema, yazı stili ve metin için QR'ı çözüp doğrular |
| `npm run typecheck` | TypeScript denetimi |

## Nasıl çalışır

Etiketin tek çizim kaynağı `lib/sticker.ts` içindeki `buildStickerSvg` işlevidir. Önizleme, PNG ve SVG aynı çıktıyı kullanır.

- `lib/sticker.ts`: QR matrisi ve etiket geometrisi
- `lib/lettering.ts`: Yazıyı satırlara bölme, sığdırma ve vektöre çevirme
- `lib/options.ts`: Temalar, yazı stilleri, hazır mesajlar
- `lib/phone.ts`: Numara biçimleri ve doğrulama

Yeni yazı stili eklemek için TTF dosyasını `public/fonts` içine koy, `lib/options.ts` ve `styles/globals.css` dosyalarına ekle.

## Baskı önerileri

- Etiketi 8 × 12 cm'den küçük basma, matbaaya SVG gönder.
- Yapıştırmadan önce kodu kendi telefonunla okut.
- Düz ve temiz bir yüzeye yapıştır, QR'ın etrafındaki beyaz boşluğu kesme.

## Lisans

Bu proje özel kullanım içindir. `public/fonts` içindeki yazı tipleri SIL Open Font License 1.1 ile dağıtılır; lisans metinleri aynı klasördedir.
