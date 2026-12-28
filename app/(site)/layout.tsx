import OfficialLinks from '@/components/layout/OfficialLinks';
import Topbar from '@/components/layout/Topbar';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="has-dock">
      <Topbar />
      <div className="shell"><OfficialLinks /></div>
      <main>{children}</main>
    </div>
  );
}
