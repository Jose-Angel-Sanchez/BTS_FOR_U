import { cleanTitle, detectMembers, isLikelyBts, isNoise, relevance, titleFromUrl } from '@/lib/btsFilter';
import { btsGroupSearchTerms, btsMemberProfiles } from '@/lib/btsMembers';
import { imageKey, isImageHost, type SizedImage } from '@/lib/imageVariants';
import { seeded, shuffle } from '@/lib/random';
import type { FeedImage } from '@/types/feed';

const SOURCE_DEADLINE_MS = 9000;
const PAGE_TIMEOUT_MS = 6000;
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
const SOLO_BONUS = 20;
const SQUARE_AVATAR = /\/\d+x\d+_RS\//;

interface FoundImage {
  url: string;
  alt: string;
}

interface Draft extends FoundImage {
  source: string;
  width?: number;
  height?: number;
  variants?: SizedImage[];
}

const decode = (value: string): string => value
  .replace(/\\u0026/g, '&')
  .replace(/\\\//g, '/')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#0?39;|&#x27;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>');

async function fetchText(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8' },
    });
    return response.ok ? await response.text() : '';
  } catch {
    return '';
  }
}

async function fetchJson<T>(url: URL): Promise<T | null> {
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      headers: { 'User-Agent': 'BTSDiscovery/1.0', Accept: 'application/json' },
    });
    return response.ok ? (await response.json()) as T : null;
  } catch {
    return null;
  }
}

function attribute(tag: string, name: string): string {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return decode(match?.[1] ?? match?.[2] ?? '');
}

export function readImages(html: string, pageUrl: string): FoundImage[] {
  const found = new Map<string, FoundImage>();

  const add = (raw: string, alt: string) => {
    let url: URL;
    try {
      url = new URL(decode(raw).trim(), pageUrl);
    } catch {
      return;
    }
    url.protocol = 'https:';
    if (!isImageHost(url.hostname) || SQUARE_AVATAR.test(url.pathname)) return;
    const key = imageKey(url.href);
    const known = found.get(key);
    if (!known) found.set(key, { url: url.href, alt });
    else if (!known.alt && alt) known.alt = alt;
  };

  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    const alt = attribute(tag, 'alt');
    for (const name of ['data-image', 'data-src', 'src']) {
      const value = attribute(tag, name);
      if (value && !value.startsWith('data:')) add(value, alt);
    }
  }
  for (const [url] of html.matchAll(/https?:(?:\\?\/){2}(?:i\.pinimg\.com|media\.gettyimages\.com|pbs\.twimg\.com\\?\/media)\\?\/[^"'\s<>)]+/gi)) add(url, '');

  return [...found.values()];
}

function readLinks(html: string, pageUrl: string, keep: (url: URL) => boolean): string[] {
  const links = new Set<string>();
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/gi)) {
    try {
      const url = new URL(decode(href), pageUrl);
      url.hash = '';
      if (keep(url)) links.add(url.href);
    } catch {
      continue;
    }
  }
  return [...links];
}

async function readPages(urls: string[], source: string): Promise<Draft[]> {
  const pages = await Promise.all(urls.map(async (url) => readImages(await fetchText(url), url)));
  return pages.flat().map((image) => ({ ...image, source }));
}

const pagesFrom = (batch: number, count: number): number[] => Array.from({ length: count }, (_, i) => batch * count + i + 1);

function getty(batch: number, member?: string): Promise<Draft[]> {
  const topic = btsMemberProfiles.find(({ id }) => id === member)?.photoTopic ?? 'bts';
  return readPages(pagesFrom(batch, 3).map((page) => `https://www.gettyimages.com.mx/fotos/${topic}?page=${page}`), 'gettyimages');
}

function wallpapers(batch: number, member?: string): Promise<Draft[]> {
  const topic = member ? `bts-${member}` : 'bts-pictures';
  return readPages(pagesFrom(batch, 2).map((page) => `https://wallpapers.com/${topic}?page=${page}`), 'wallpapers');
}

async function usbtsarmy(batch: number): Promise<Draft[]> {
  const listing = 'https://www.usbtsarmy.com/photos';
  const links = readLinks(await fetchText(listing), listing, (url) => url.hostname === 'www.usbtsarmy.com' && url.pathname.length > 1 && url.pathname !== '/photos');
  return readPages(links.slice(batch * 10, batch * 10 + 10), 'usbtsarmy');
}

async function wikimedia(batch: number, member?: string): Promise<Draft[]> {
  const profile = btsMemberProfiles.find(({ id }) => id === member);
  const terms = profile?.searchTerms ?? btsGroupSearchTerms;
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrsearch: terms[batch % terms.length], gsrnamespace: '6', gsrlimit: '30',
    gsroffset: String(Math.floor(batch / terms.length) * 30), prop: 'imageinfo', iiprop: 'url|size',
  }).toString();
  const data = await fetchJson<{ query?: { pages?: Record<string, { title?: string; imageinfo?: Array<{ url: string; width: number; height: number }> }> } }>(url);

  return Object.values(data?.query?.pages ?? {}).flatMap(({ title = '', imageinfo }) => {
    const image = imageinfo?.[0];
    if (!image || !/\.(?:jpe?g|png|webp)$/i.test(image.url)) return [];
    return [{ url: image.url, alt: title.replace(/^File:/, '').replace(/\.\w+$/, ''), source: 'wikimedia', width: image.width, height: image.height }];
  });
}

interface RedditImage {
  url: string;
  width: number;
  height: number;
}

async function reddit(member?: string): Promise<Draft[]> {
  const search = btsMemberProfiles.find(({ id }) => id === member)?.label ?? 'photo';
  const boards = await Promise.all(['bangtan', 'bts7'].map(async (board) => {
    const url = new URL(`https://www.reddit.com/r/${board}/search.json`);
    url.search = new URLSearchParams({ q: search, restrict_sr: 'on', sort: 'top', t: 'year', limit: '40', raw_json: '1' }).toString();
    const data = await fetchJson<{ data?: { children?: Array<{ data: { title: string; preview?: { images?: Array<{ source: RedditImage; resolutions: RedditImage[] }> } } }> } }>(url);
    return (data?.data?.children ?? []).flatMap(({ data: post }) => {
      const image = post.preview?.images?.[0];
      if (!image) return [];
      return [{ ...image.source, alt: `BTS ${post.title}`, source: 'reddit', variants: [...image.resolutions, image.source].map(({ url: href, width }) => ({ url: href, width })).filter(({ width }) => width >= 216) }];
    });
  }));
  return boards.flat();
}

const pinterest = (): Promise<Draft[]> => readPages(['https://www.pinterest.com/ideas/bts-pictures/951067205805/'], 'pinterest');
const x = (): Promise<Draft[]> => readPages(['https://x.com/btspicstwt_'], 'x');

const SPECIFIC = new Set(['gettyimages', 'wallpapers', 'wikimedia', 'reddit']);

function toFeedImage(draft: Draft, member?: string): FeedImage | null {
  const slug = titleFromUrl(draft.url);
  const title = cleanTitle(draft.alt.length > 8 ? draft.alt : slug || draft.alt);
  const text = `${draft.alt} ${slug}`;
  if (isNoise(text)) return null;
  if (SPECIFIC.has(draft.source) && !isLikelyBts(`${text} ${draft.source === 'wallpapers' ? 'bts' : ''}`)) return null;

  const members = detectMembers(`bts ${text}`);
  if (member && !members.includes(member)) return null;

  return {
    id: imageKey(draft.url),
    type: 'image',
    title: title || 'BTS',
    url: draft.url,
    source: draft.source,
    member: members.length === 1 ? members[0] : null,
    width: draft.width,
    height: draft.height,
    variants: draft.variants,
    tags: ['bts', draft.source, ...members],
  };
}

function interleave(groups: FeedImage[][]): FeedImage[] {
  const mixed: FeedImage[] = [];
  for (let i = 0; groups.some((group) => i < group.length); i += 1) {
    for (const group of groups) if (group[i]) mixed.push(group[i]);
  }
  return mixed;
}

const within = (job: Promise<Draft[]>): Promise<Draft[]> => Promise.race([
  job.catch(() => []),
  new Promise<Draft[]>((resolve) => { setTimeout(resolve, SOURCE_DEADLINE_MS, []); }),
]);

export async function scrapeBatch(batch: number, member?: string): Promise<FeedImage[]> {
  const jobs = [getty(batch, member), wallpapers(batch, member), wikimedia(batch, member)];
  if (!member) jobs.push(usbtsarmy(batch));
  if (batch === 0) jobs.push(pinterest(), x(), reddit(member));

  const random = seeded(batch + 1);
  const seen = new Set<string>();
  const groups = (await Promise.all(jobs.map(within))).map((drafts) => {
    const images = drafts.map((draft) => toFeedImage(draft, member)).filter((image): image is FeedImage => {
      if (!image || seen.has(image.id)) return false;
      seen.add(image.id);
      return true;
    });
    const rank = (image: FeedImage) => relevance(image.title) + (member && image.member ? SOLO_BONUS : 0);
    return shuffle(images, random).sort((a, b) => rank(b) - rank(a));
  });
  return interleave(groups);
}
