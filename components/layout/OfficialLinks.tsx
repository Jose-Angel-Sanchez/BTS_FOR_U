import { officialGroupLinks, officialMemberLinks } from '@/lib/officialLinks';

const links = [...officialGroupLinks, ...officialMemberLinks];

export default function OfficialLinks() {
  return (
    <nav className="links-strip" aria-label="Cuentas oficiales">
      <div className="links-track">
        {[false, true].map((copy) => links.map(({ label, href }) => (
          <a key={`${href}${copy}`} href={href} target="_blank" rel="noreferrer noopener" aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}>
            {label}
          </a>
        )))}
      </div>
    </nav>
  );
}
