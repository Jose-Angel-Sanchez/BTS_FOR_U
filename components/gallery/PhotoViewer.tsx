'use client';

import { Check, ChevronLeft, ChevronRight, Copy, Download, ExternalLink, EyeOff, QrCode, Share2, X } from 'lucide-react';
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { imageSizes, pickSize } from '@/lib/imageVariants';
import { ratioOf } from '@/lib/masonry';
import { pushInteraction } from '@/store/personalization';
import type { FeedImage } from '@/types/feed';
import type { InteractionEvent } from '@/types/preferences';

const SWIPE_PIXELS = 56;
const NOTICE_MS = 2200;
const SOURCES: Record<string, string> = {
  gettyimages: 'Getty Images',
  usbtsarmy: 'US BTS ARMY',
  wikimedia: 'Wikimedia Commons',
  wallpapers: 'Wallpapers.com',
  pinterest: 'Pinterest',
  reddit: 'Reddit',
  x: 'X',
};

interface PhotoViewerProps {
  images: FeedImage[];
  index: number;
  onMove: (index: number) => void;
  onClose: () => void;
  onHide: (image: FeedImage) => void;
}

const largest = (image: FeedImage): string => imageSizes(image).at(-1)?.url ?? image.url;
const forScreen = (image: FeedImage): string => pickSize(image, Math.min(window.innerWidth, 940) * Math.min(window.devicePixelRatio, 2));

async function readBlob(image: FeedImage): Promise<Blob> {
  const response = await fetch(`/api/image-proxy?url=${encodeURIComponent(largest(image))}`);
  if (!response.ok) throw new Error(String(response.status));
  return response.blob();
}

async function toPng(blob: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
  return new Promise((resolve, reject) => { canvas.toBlob((png) => (png ? resolve(png) : reject(new Error('png'))), 'image/png'); });
}

export default function PhotoViewer({ images, index, onMove, onClose, onHide }: PhotoViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const image = images[index];

  const move = useCallback((step: number) => {
    const next = index + step;
    if (next < 0 || next >= images.length) return;
    setShowQr(false);
    onMove(next);
  }, [index, images.length, onMove]);

  const close = () => window.history.back();

  useEffect(() => {
    dialog.current?.showModal();
    window.history.pushState({ photo: true }, '');
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('popstate', onClose);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('popstate', onClose);
    };
  }, [onClose]);

  useEffect(() => {
    for (const near of [images[index + 1], images[index - 1]]) {
      if (!near) continue;
      const preload = new Image();
      preload.referrerPolicy = 'no-referrer';
      preload.src = forScreen(near);
    }
  }, [images, index]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const track = (type: InteractionEvent['type']) => {
    pushInteraction({ itemId: image.id, type, tags: image.tags, member: image.member, at: new Date().toISOString() });
  };

  const run = async (type: InteractionEvent['type'], job: () => Promise<string>, failed: string) => {
    setBusy(true);
    try {
      setNotice(await job());
      track(type);
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setNotice(failed);
    } finally {
      setBusy(false);
    }
  };

  const download = () => run('download', async () => {
    const url = URL.createObjectURL(await readBlob(image));
    const link = document.createElement('a');
    link.href = url;
    link.download = `bts-${image.member ?? 'foto'}-${Date.now()}.jpg`;
    link.click();
    URL.revokeObjectURL(url);
    return 'Foto descargada';
  }, 'No se pudo descargar esta foto');

  const copy = () => run('copy', async () => {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': readBlob(image).then(toPng) })]);
    return 'Foto copiada';
  }, 'No se pudo copiar esta foto');

  const share = () => run('share', async () => {
    if (navigator.share) {
      await navigator.share({ title: image.title, url: largest(image) });
      return '';
    }
    await navigator.clipboard.writeText(largest(image));
    return 'Enlace copiado';
  }, 'No se pudo compartir esta foto');

  const onPointerUp = (event: PointerEvent) => {
    const from = start.current;
    start.current = null;
    if (!from) return;
    const x = event.clientX - from.x;
    if (Math.abs(x) > SWIPE_PIXELS && Math.abs(x) > Math.abs(event.clientY - from.y) * 1.4) move(x < 0 ? 1 : -1);
  };

  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label={image.title}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === dialog.current) close(); }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') move(1);
        if (event.key === 'ArrowLeft') move(-1);
      }}
    >
      <div
        className="viewer-stage"
        onPointerDown={(event) => { start.current = event.isPrimary ? { x: event.clientX, y: event.clientY } : null; }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { start.current = null; }}
      >
        {showQr ? (
          <div className="grid justify-items-center gap-4 p-6 text-center">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&data=${encodeURIComponent(largest(image))}`}
              alt="Código QR de la foto"
              width={240}
              height={240}
              className="rounded-2xl bg-white"
            />
            <p className="text-muted">Escanéalo para abrir la foto en otro dispositivo.</p>
          </div>
        ) : (
          <>
            <img key={`small-${image.id}`} src={pickSize(image, 474)} alt="" draggable={false} referrerPolicy="no-referrer" />
            <img key={image.id} src={forScreen(image)} alt={image.title} draggable={false} referrerPolicy="no-referrer" width={1000} height={Math.round(1000 * ratioOf(image))} />
          </>
        )}
        <button type="button" className="btn btn-icon absolute right-3 top-3" aria-label="Cerrar" autoFocus onClick={close}><X /></button>
        {index > 0 && <button type="button" className="btn btn-icon absolute left-3 top-1/2 -translate-y-1/2 max-md:hidden" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft /></button>}
        {index < images.length - 1 && <button type="button" className="btn btn-icon absolute right-3 top-1/2 -translate-y-1/2 max-md:hidden" aria-label="Foto siguiente" onClick={() => move(1)}><ChevronRight /></button>}
      </div>

      <div className="viewer-tools">
        <div>
          <p className="line-clamp-2 font-semibold md:line-clamp-4">{image.title}</p>
          <p className="text-sm text-muted">Fuente: {SOURCES[image.source] ?? image.source}</p>
        </div>
        <div className="grid grid-cols-6 md:grid-cols-1">
          <button type="button" className="tool" disabled={busy} onClick={download}><Download />Bajar</button>
          <button type="button" className="tool" disabled={busy} onClick={copy}>{notice === 'Foto copiada' ? <Check /> : <Copy />}Copiar</button>
          <button type="button" className="tool" disabled={busy} onClick={share}><Share2 />Enviar</button>
          <button type="button" className="tool" aria-pressed={showQr} onClick={() => setShowQr(!showQr)}><QrCode />{showQr ? 'Foto' : 'QR'}</button>
          <a className="tool" href={largest(image)} target="_blank" rel="noreferrer noopener"><ExternalLink />Original</a>
          <button type="button" className="tool" onClick={() => { close(); onHide(image); }}><EyeOff />Ocultar</button>
        </div>
      </div>

      {notice && <p className="toast" role="status">{notice}</p>}
    </dialog>
  );
}
