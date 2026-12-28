import type { Metadata } from 'next';
import VideoShelf from '@/components/videos/VideoShelf';

export const metadata: Metadata = { title: 'Videos' };

export default function VideosPage() {
  return (
    <div className="shell pb-10">
      <h1 className="pb-5 pt-3 text-[2rem] sm:text-5xl">Videos de BTS</h1>
      <VideoShelf />
    </div>
  );
}
