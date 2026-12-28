import { Clapperboard, Gamepad2, Images } from 'lucide-react';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import OfficialLinks from '@/components/layout/OfficialLinks';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { getFeedPage } from '@/lib/feed';
import { pickSize, srcSet } from '@/lib/imageVariants';
import { ratioOf } from '@/lib/masonry';

export const revalidate = 3600;
export const maxDuration = 30;

const FAN = [
  { turn: '-13deg', color: 'var(--sky)', place: 'left-0 top-[9%] z-0' },
  { turn: '12deg', color: 'var(--coral)', place: 'right-0 top-[7%] z-10' },
  { turn: '-2deg', color: 'var(--butter)', place: 'left-1/2 top-0 z-20 -translate-x-1/2' },
];

const DOORS = [
  { href: '/home', label: 'Ver fotos', icon: Images, style: 'btn-accent' },
  { href: '/games', label: 'Jugar', icon: Gamepad2, style: 'btn-butter' },
  { href: '/videos', label: 'Ver videos', icon: Clapperboard, style: '' },
];

export default async function WelcomePage() {
  const feed = await getFeedPage(0);
  const portraits = (feed?.items ?? []).filter((image) => ratioOf(image) > 1.2).slice(0, FAN.length);

  return (
    <div className="shell flex min-h-dvh flex-col">
      <header className="topbar-row">
        <span className="brand">BTS For U</span>
        <ThemeToggle />
      </header>

      <main className="grid flex-1 content-center items-center gap-8 py-4 md:grid-cols-[1.1fr_0.9fr] md:gap-12">
        <div className="relative mx-auto aspect-[1.12] w-full max-w-[min(21rem,42dvh)] md:order-2 md:max-w-[min(30rem,70dvh)]">
          {FAN.map(({ turn, color, place }, index) => (
            <div key={turn} className={`absolute w-[52%] ${place}`}>
              <div className="photocard" style={{ '--turn': turn, '--card': color } as CSSProperties}>
                {portraits[index] && (
                  <img src={pickSize(portraits[index], 474)} srcSet={srcSet(portraits[index])} sizes="(max-width: 767px) 45vw, 16rem" alt={portraits[index].title} fetchPriority="high" decoding="async" referrerPolicy="no-referrer" />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center md:text-left">
          <h1 className="text-[2.7rem] sm:text-6xl lg:text-[5.4rem]">Todo BTS en un solo lugar</h1>
          <p className="mx-auto mt-4 max-w-[34rem] text-lg text-muted md:mx-0">Fotos del grupo y de cada integrante, videos oficiales y cinco juegos para ARMY.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
            {DOORS.map(({ href, label, icon: Icon, style }) => (
              <Link key={href} href={href} className={`btn ${style}`}><Icon aria-hidden="true" />{label}</Link>
            ))}
          </div>
        </div>
      </main>

      <OfficialLinks />
    </div>
  );
}
