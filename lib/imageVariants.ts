export interface SizedImage {
  url: string;
  width: number;
}

export interface ImageSource {
  url: string;
  width?: number;
  variants?: SizedImage[];
}

interface Cdn {
  match: RegExp;
  key: (parts: RegExpMatchArray) => string;
  sizes: (parts: RegExpMatchArray) => SizedImage[];
}

const WIKI_WIDTHS = [330, 500, 960, 1280];

const CDNS: Cdn[] = [
  {
    match: /^https:\/\/i\.pinimg\.com\/[^/]+\/((?:[0-9a-f]{2}\/){3}[0-9a-f]+)\.\w+/i,
    key: (parts) => `pin:${parts[1]}`,
    sizes: (parts) => [236, 474, 736].map((width) => ({ width, url: `https://i.pinimg.com/${width}x/${parts[1]}.jpg` })),
  },
  {
    match: /^(https:\/\/images\.squarespace-cdn\.com\/([^?]+))/i,
    key: (parts) => `sq:${parts[2]}`,
    sizes: (parts) => [300, 500, 750, 1000, 1500].map((width) => ({ width, url: `${parts[1]}?format=${width}w` })),
  },
  {
    match: /^https:\/\/wallpapers\.com\/images\/[^/]+\/([^/?]+)\.(\w+)/i,
    key: (parts) => `wall:${parts[1]}`,
    sizes: (parts) => [
      { width: 300, url: `https://wallpapers.com/images/thumbnail/${parts[1]}.${parts[2]}` },
      { width: 900, url: `https://wallpapers.com/images/high/${parts[1]}.${parts[2]}` },
    ],
  },
  {
    match: /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/\w+)\/(?:thumb\/)?(\w\/\w\w\/([^/]+))/i,
    key: (parts) => `wiki:${parts[2]}`,
    sizes: (parts) => WIKI_WIDTHS.map((width) => ({ width, url: `${parts[1]}/thumb/${parts[2]}/${width}px-${parts[3]}` })),
  },
  {
    match: /^(https:\/\/pbs\.twimg\.com\/media\/([\w-]+))/i,
    key: (parts) => `x:${parts[2]}`,
    sizes: (parts) => [
      { width: 360, url: `${parts[1]}?format=jpg&name=360x360` },
      { width: 680, url: `${parts[1]}?format=jpg&name=small` },
      { width: 1200, url: `${parts[1]}?format=jpg&name=medium` },
    ],
  },
  {
    match: /^https:\/\/media\.gettyimages\.com\/id\/(\d+)\//i,
    key: (parts) => `getty:${parts[1]}`,
    sizes: (parts) => [{ width: 612, url: parts.input ?? '' }],
  },
];

export const IMAGE_HOSTS = [
  'i.pinimg.com',
  'images.squarespace-cdn.com',
  'wallpapers.com',
  'upload.wikimedia.org',
  'pbs.twimg.com',
  'media.gettyimages.com',
  'preview.redd.it',
  'i.redd.it',
  'i.ytimg.com',
];

function find(url: string): { cdn: Cdn; parts: RegExpMatchArray } | null {
  for (const cdn of CDNS) {
    const parts = url.match(cdn.match);
    if (parts) return { cdn, parts };
  }
  return null;
}

export function imageKey(url: string): string {
  const found = find(url);
  return found ? found.cdn.key(found.parts) : url.split('?')[0];
}

export function imageSizes({ url, width, variants }: ImageSource): SizedImage[] {
  if (variants?.length) return variants;
  const found = find(url);
  if (!found) return [{ url, width: width ?? 1200 }];
  const sizes = found.cdn.sizes(found.parts);
  if (!width) return sizes;
  const fitting = sizes.filter((size) => size.width <= width);
  return fitting.length ? fitting : [{ url, width }];
}

export function pickSize(image: ImageSource, pixels: number): string {
  const sizes = imageSizes(image);
  return (sizes.find((size) => size.width >= pixels * 0.9) ?? sizes[sizes.length - 1]).url;
}

export function srcSet(image: ImageSource): string {
  return imageSizes(image).map((size) => `${size.url} ${size.width}w`).join(', ');
}

export const isImageHost = (host: string): boolean => IMAGE_HOSTS.includes(host.toLowerCase());

export const posterUrl = (videoId: string, size: 'mqdefault' | 'maxresdefault' = 'mqdefault'): string => `https://i.ytimg.com/vi_webp/${videoId}/${size}.webp`;
