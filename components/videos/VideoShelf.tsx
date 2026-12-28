'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';
import { posterUrl } from '@/lib/imageVariants';
import { embedUrl, FEATURED_VIDEOS, VIDEO_CATALOG, type Video } from '@/lib/videos';

const keyOf = ({ id, playlist }: Video): string => playlist ?? id;

function VideoCard({ video, playing, large = false, onPlay }: { video: Video; playing: boolean; large?: boolean; onPlay: () => void }) {
  return (
    <article className={playing && !large ? 'col-span-full' : undefined}>
      {playing ? (
        <div className="video">
          <iframe src={embedUrl(video)} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; web-share" allowFullScreen />
        </div>
      ) : (
        <button type="button" className="video" onClick={onPlay} aria-label={`Reproducir ${video.title}`}>
          <img
            src={posterUrl(video.id, large ? 'maxresdefault' : 'mqdefault')}
            alt=""
            loading={large ? 'eager' : 'lazy'}
            decoding="async"
            onError={(event) => {
              const small = posterUrl(video.id);
              if (event.currentTarget.src !== small) event.currentTarget.src = small;
            }}
          />
          <span className="video-play"><Play className="h-5 w-5 fill-current" aria-hidden="true" /></span>
        </button>
      )}
      <p className="mt-2 text-[0.95rem] font-semibold leading-snug sm:text-base">{video.title}</p>
      {video.year && <p className="text-sm text-muted">{video.year}</p>}
    </article>
  );
}

export default function VideoShelf() {
  const [playing, setPlaying] = useState<string | null>(null);
  const card = (video: Video, large = false) => (
    <VideoCard key={keyOf(video)} video={video} large={large} playing={playing === keyOf(video)} onPlay={() => setPlaying(keyOf(video))} />
  );

  return (
    <>
      <section className="grid gap-5 md:grid-cols-2" aria-label="Destacados">{FEATURED_VIDEOS.map((video) => card(video, true))}</section>
      <h2 className="mb-4 mt-9 text-2xl sm:text-3xl">Videos oficiales</h2>
      <section className="grid grid-flow-dense grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5">{VIDEO_CATALOG.map((video) => card(video))}</section>
    </>
  );
}
