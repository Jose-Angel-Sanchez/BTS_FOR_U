import type { Metadata, Viewport } from 'next';
import './globals.css';
import { display, text } from '@/app/fonts';
import Backdrop from '@/components/layout/Backdrop';

export const metadata: Metadata = {
  title: { default: 'BTS For U', template: '%s | BTS For U' },
  description: 'Fotos, videos y juegos de BTS para ARMY, en español.',
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: '#0c0814',
};

const readTheme = `try{document.documentElement.dataset.theme=localStorage.getItem('bts.theme')==='light'?'light':'dark'}catch{}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${text.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: readTheme }} />
      </head>
      <body>
        <Backdrop />
        {children}
      </body>
    </html>
  );
}
