import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Fraunces, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

// Stand-in typefaces (PROMPT.md 3.3). Final faces are still unresolved.
const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const sleeve = Fraunces({
  subsets: ['latin'],
  variable: '--font-sleeve',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'herumi — One Side',
  description:
    'A listening room. Choose one of tonight’s six records, play one side, and look inside the gramophone while it plays.',
};

export const viewport: Viewport = {
  themeColor: '#120D0A',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${sleeve.variable}`}>
      <body>{children}</body>
    </html>
  );
}
