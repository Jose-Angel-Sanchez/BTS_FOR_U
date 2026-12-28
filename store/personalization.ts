import { imageKey } from '@/lib/imageVariants';
import type { InteractionEvent } from '@/types/preferences';

const INTERACTIONS_KEY = 'bts.interactions.v1';
const BLACKLIST_KEY = 'bts.blacklist.v1';
const MAX_EVENTS = 1000;
const MAX_HIDDEN = 3000;

const EVENT_BOOST: Record<InteractionEvent['type'], number> = { download: 4, share: 3, copy: 2, view: 1, open_video: 1 };

interface BlacklistStore {
  ids: string[];
  urls?: string[];
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function forget(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    return;
  }
}

export const getInteractions = (): InteractionEvent[] => read<InteractionEvent[]>(INTERACTIONS_KEY, []);

export function pushInteraction(event: InteractionEvent): InteractionEvent[] {
  const events = [...getInteractions(), event].slice(-MAX_EVENTS);
  write(INTERACTIONS_KEY, events);
  return events;
}

export const clearInteractions = (): void => forget(INTERACTIONS_KEY);

export function getBlacklist(): { ids: string[] } {
  const { ids = [], urls = [] } = read<BlacklistStore>(BLACKLIST_KEY, { ids: [] });
  return { ids: [...ids, ...urls.map(imageKey)] };
}

export function addToBlacklist(id: string): { ids: string[] } {
  const next = { ids: [...new Set([...getBlacklist().ids, id])].slice(-MAX_HIDDEN) };
  write(BLACKLIST_KEY, next);
  return next;
}

export const clearBlacklist = (): void => forget(BLACKLIST_KEY);

export function preferenceWeight(tags: string[], events: InteractionEvent[] = getInteractions()): number {
  if (!events.length) return 0;
  const score = events.reduce((sum, event) => sum + event.tags.filter((tag) => tags.includes(tag)).length * EVENT_BOOST[event.type], 0);
  return score / events.length;
}
