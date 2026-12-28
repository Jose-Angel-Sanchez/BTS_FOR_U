import Link from 'next/link';
import NavLinks from '@/components/layout/NavLinks';
import ThemeToggle from '@/components/layout/ThemeToggle';

export default function Topbar() {
  return (
    <header className="topbar">
      <div className="shell topbar-row">
        <Link href="/" className="brand">BTS For U</Link>
        <div className="flex items-center gap-3">
          <NavLinks />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
