'use client';

import { Clapperboard, Gamepad2, Images } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { name: 'Fotos', href: '/home', icon: Images },
  { name: 'Juegos', href: '/games', icon: Gamepad2 },
  { name: 'Videos', href: '/videos', icon: Clapperboard },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Principal">
      {LINKS.map(({ name, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="nav-link"
          aria-current={pathname.startsWith(href) ? 'page' : undefined}
          onClick={(event) => {
            if (pathname !== href) return;
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <Icon aria-hidden="true" />
          {name}
        </Link>
      ))}
    </nav>
  );
}
