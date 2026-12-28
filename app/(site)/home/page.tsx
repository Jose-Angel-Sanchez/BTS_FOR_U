import type { Metadata } from 'next';
import { preconnect } from 'react-dom';
import Gallery from '@/components/gallery/Gallery';
import { getFeedPage } from '@/lib/feed';

export const metadata: Metadata = { title: 'Fotos' };
export const revalidate = 3600;
export const maxDuration = 30;

export default async function HomePage() {
  preconnect('https://i.pinimg.com');
  preconnect('https://media.gettyimages.com');
  preconnect('https://images.squarespace-cdn.com');

  return (
    <div className="shell">
      <h1 className="pt-3 text-[2rem] sm:text-5xl">Fotos de BTS</h1>
      <Gallery first={await getFeedPage(0)} />
    </div>
  );
}
