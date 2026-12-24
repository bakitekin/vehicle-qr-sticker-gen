import type { AppProps } from 'next/app';
import Head from 'next/head';
import '@fontsource-variable/overpass';
import '../styles/globals.css';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Araç camı için QR etiket oluşturucu</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="Telefon numaranı QR koda çevir, araç camı etiketini baskıya hazır PNG veya SVG olarak ücretsiz indir."
        />
        <meta name="theme-color" content="#C9D8DC" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
