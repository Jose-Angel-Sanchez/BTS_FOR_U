import type { SizedImage } from '@/lib/imageVariants';

export interface FeedImage {
  id: string;
  type: 'image';
  title: string;
  url: string;
  source: string;
  member: string | null;
  width?: number;
  height?: number;
  ratio?: number;
  variants?: SizedImage[];
  tags: string[];
}

export interface FeedPage {
  items: FeedImage[];
  page: number;
  nextPage: number;
}
