import { btsMemberProfiles } from '@/lib/btsMembers';

const EXCLUDED_TERMS = ['blackpink', 'twice', 'stray kids', 'newjeans', 'exo', 'nct', 'itzy', 'aespa', 'ive'];
const STRICT_TERMS = ['bangtan', '방탄소년단', 'bulletproof boy scouts'];
const SUPPORT_TERMS = ['kpop', 'k-pop', 'k pop', 'idol', 'hybe', 'bighit', 'big hit', 'army', 'ot7', 'music', 'award', 'concert', 'perform', 'press conference', 'stage', 'photoshoot', 'dispatch', 'festa', 'wallpaper', 'tour', 'kim namjoon', 'kim seokjin', 'min yoongi', 'jung hoseok', 'park jimin', 'kim taehyung', 'jeon jungkook'];
const NOISE = /clip ?art|imagenes de stock|ilustracion|collage|\banime\b|cartoon|chibi|skytrain|bus rapid|rapid transit|railway|metro\b|station|\bline n|opaque|feather|logo|\bicon|favicon|symbol|banner|troph|\bchart|header|sprite|avatar|placeholder|thumbnail|button|\bmerch|billboard ad|\bmural|\bfans? (?:of|gather|wait|cheer|pose|hold|queue|take|arrive|line)|yoshihide|prime minister/i;
const SITE_SUFFIX = /\s*[—|-]\s*(?:BTS )?(?:[\w-]+ ){0,3}(?:Pictures?|Wallpapers?(?:\.com)?)\s*$/i;
const GENERIC_TITLE = /^(?:(?:this )?pin\b.{0,20}|image|imagen|photo|foto)$/i;
const PORTRAIT_TERMS = ['selfie', 'selca', 'closeup', 'close up', 'portrait', 'photoshoot', 'dispatch', 'photocard'];
const NAMES: Array<[RegExp, string]> = [
  [/\bbts\b/gi, 'BTS'],
  [/\bk pop\b/gi, 'K-pop'],
  [/\brm\b/gi, 'RM'],
  [/\bjin\b/gi, 'Jin'],
  [/\bsuga\b/gi, 'SUGA'],
  [/\bj hope\b/gi, 'j-hope'],
  [/\bjimin\b/gi, 'Jimin'],
  [/\bjungkook\b/gi, 'Jung Kook'],
];

export function normalizeText(input: string): string {
  return input.normalize('NFD').replace(/\p{Diacritic}/gu, '').normalize('NFC').replace(/[<>`]/g, '').replace(/[\s_]+/g, ' ').trim().toLowerCase();
}

export function isWholeWord(haystack: string, needle: string): boolean {
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(haystack);
}

function hasBtsContext(haystack: string): boolean {
  if (STRICT_TERMS.some((term) => haystack.includes(term))) return true;
  return isWholeWord(haystack, 'bts') && SUPPORT_TERMS.some((term) => haystack.includes(term));
}

export const isNoise = (text: string): boolean => NOISE.test(normalizeText(text));

export function detectMembers(text: string): string[] {
  const haystack = normalizeText(text);
  const inContext = isWholeWord(haystack, 'bts') || hasBtsContext(haystack);
  const namesV = /(?:^|[\s,&(])V(?:$|[\s,.)])/.test(text);
  return btsMemberProfiles
    .filter(({ id, aliases }) => aliases.some((alias) => haystack.includes(alias)) || (inContext && (id === 'v' ? namesV : isWholeWord(haystack, id))))
    .map(({ id }) => id);
}

export function isLikelyBts(text: string): boolean {
  const haystack = normalizeText(text);
  if (EXCLUDED_TERMS.some((term) => isWholeWord(haystack, term))) return false;
  return isWholeWord(haystack, 'bts') || hasBtsContext(haystack) || detectMembers(haystack).length > 0;
}

export function relevance(text: string): number {
  const haystack = normalizeText(text);
  let score = detectMembers(haystack).length ? 8 : 0;
  if (PORTRAIT_TERMS.some((term) => haystack.includes(term))) score += 6;
  if (hasBtsContext(haystack)) score += 2;
  return score;
}

export function titleFromUrl(url: string): string {
  let file = '';
  try {
    file = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '');
  } catch {
    return '';
  }
  let words = file.replace(/\.\w{3,4}$/, '').split(/[-_+\s]+/).filter(Boolean);
  const last = words[words.length - 1] ?? '';
  if (words.length > 1 && last.length >= 12 && /\d/.test(last)) words = words.slice(0, -1);
  const readable = words.filter((word) => /[a-z]{2,}/i.test(word) && !/^[0-9a-f]{12,}$/i.test(word));
  return readable.length >= 2 ? cleanTitle(words.join(' ')) : '';
}

export function cleanTitle(raw: string): string {
  let title = raw.replace(/[<>`]/g, '').replace(/\s+/g, ' ').replace(SITE_SUFFIX, '').trim();
  if (GENERIC_TITLE.test(title)) return '';
  for (const [pattern, name] of NAMES) title = title.replace(pattern, name);
  if (title.length > 120) title = `${title.slice(0, 117).replace(/\s\S*$/, '')}…`;
  return title.charAt(0).toUpperCase() + title.slice(1);
}
