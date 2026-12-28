import localFont from 'next/font/local';

export const display = localFont({
  src: '../node_modules/@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2',
  variable: '--font-display',
  weight: '400',
  display: 'swap',
});

export const text = localFont({
  src: '../node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2',
  variable: '--font-text',
  weight: '100 900',
  display: 'swap',
});
