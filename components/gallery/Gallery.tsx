'use client';

import { RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import PhotoBoard from '@/components/gallery/PhotoBoard';
import PhotoSkeleton from '@/components/gallery/PhotoSkeleton';
import PhotoViewer from '@/components/gallery/PhotoViewer';
import { btsMemberProfiles } from '@/lib/btsMembers';
import { chooseMember, dropImages, type FeedState, loadMore, readFeed, readMember, subscribeFeed } from '@/lib/clientFeed';
import { addToBlacklist, getBlacklist } from '@/store/personalization';
import type { FeedPage } from '@/types/feed';

const FILTERS = [{ id: '', label: 'Todos' }, ...btsMemberProfiles.map(({ id, label }) => ({ id, label }))];

export default function Gallery({ first }: { first: FeedPage | null }) {
  const top = useRef<HTMLDivElement>(null);
  const member = useSyncExternalStore(subscribeFeed, readMember, () => '');
  const [open, setOpen] = useState<number | null>(null);
  const [serverState] = useState<FeedState>(() => ({ items: first?.items ?? [], nextPage: first?.nextPage ?? 0, status: 'idle' }));

  const read = useCallback(() => readFeed(member, member ? null : first), [member, first]);
  const { items, status } = useSyncExternalStore(subscribeFeed, read, () => serverState);
  const more = useCallback(() => { if (read().status !== 'failed') void loadMore(member); }, [member, read]);

  const close = useCallback(() => setOpen(null), []);

  useEffect(() => { dropImages(getBlacklist().ids); }, []);
  useEffect(() => { if (!items.length) more(); }, [items.length, more]);

  const choose = (id: string) => {
    chooseMember(id);
    const offset = top.current?.getBoundingClientRect().top ?? 0;
    if (offset < 0) window.scrollTo({ top: window.scrollY + offset });
  };

  return (
    <div ref={top}>
      <div className="filters">
        <div className="chips" role="group" aria-label="Filtrar por integrante">
          {FILTERS.map(({ id, label }) => (
            <button key={id} type="button" className="chip" aria-pressed={member === id} onClick={() => choose(id)}>{label}</button>
          ))}
        </div>
      </div>

      {items.length ? <PhotoBoard key={member} images={items} onOpen={setOpen} onNearEnd={more} /> : status !== 'failed' && <PhotoSkeleton />}

      <div className="grid min-h-28 place-items-center py-6 text-center text-muted" aria-live="polite">
        {status === 'failed' ? (
          <div className="grid justify-items-center gap-3">
            <p>No llegaron más fotos. Revisa tu conexión o inténtalo de nuevo.</p>
            <button type="button" className="btn btn-accent" onClick={() => void loadMore(member)}><RotateCcw />Cargar más fotos</button>
          </div>
        ) : items.length > 0 && status === 'loading' && <p>Cargando más fotos</p>}
      </div>

      {open !== null && items[open] && (
        <PhotoViewer
          images={items}
          index={open}
          onMove={setOpen}
          onClose={close}
          onHide={(image) => {
            addToBlacklist(image.id);
            dropImages([image.id]);
            close();
          }}
        />
      )}
    </div>
  );
}
