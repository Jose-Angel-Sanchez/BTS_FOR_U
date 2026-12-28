import type { FeedImage, FeedPage } from '@/types/feed';
import { getBlacklist, getInteractions, preferenceWeight } from '@/store/personalization';

export interface FeedState {
  items: FeedImage[];
  nextPage: number;
  status: 'idle' | 'loading' | 'failed';
}

const MAX_EMPTY_PAGES = 3;
const EMPTY: FeedState = { items: [], nextPage: 0, status: 'idle' };

const states = new Map<string, FeedState>();
let chosenMember = '';
const listeners = new Set<() => void>();

const write = (member: string, state: FeedState): void => {
  states.set(member, state);
  listeners.forEach((listener) => listener());
};

export const subscribeFeed = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export const readMember = (): string => chosenMember;

export function chooseMember(member: string): void {
  chosenMember = member;
  listeners.forEach((listener) => listener());
}

export function readFeed(member: string, first?: FeedPage | null): FeedState {
  const known = states.get(member);
  if (known) return known;
  if (!first?.items.length) return EMPTY;
  const state: FeedState = { items: first.items, nextPage: first.nextPage, status: 'idle' };
  states.set(member, state);
  return state;
}

export async function fetchFeedPage(page: number, member = ''): Promise<FeedPage> {
  const response = await fetch(`/api/bts-images?page=${page}${member ? `&member=${member}` : ''}`);
  if (!response.ok) throw new Error(String(response.status));
  return await response.json() as FeedPage;
}

export async function loadMore(member: string): Promise<void> {
  const current = readFeed(member);
  if (current.status === 'loading') return;
  write(member, { ...current, status: 'loading' });

  const known = new Set(current.items.map(({ id }) => id));
  const hidden = new Set(getBlacklist().ids);
  const events = getInteractions();
  let { nextPage } = current;
  try {
    for (let tries = 0; tries < MAX_EMPTY_PAGES; tries += 1) {
      const page = await fetchFeedPage(nextPage, member);
      nextPage = page.nextPage;
      const fresh = page.items
        .filter(({ id }) => !known.has(id) && !hidden.has(id))
        .map((item) => ({ item, weight: preferenceWeight(item.tags, events) }))
        .sort((a, b) => b.weight - a.weight)
        .map(({ item }) => item);
      if (fresh.length) {
        write(member, { items: [...readFeed(member).items, ...fresh], nextPage, status: 'idle' });
        return;
      }
    }
  } catch {
    write(member, { ...readFeed(member), nextPage, status: 'failed' });
    return;
  }
  write(member, { ...readFeed(member), nextPage, status: 'failed' });
}

export function dropImages(ids: string[]): void {
  const hidden = new Set(ids);
  for (const [member, state] of states) {
    if (state.items.some(({ id }) => hidden.has(id))) states.set(member, { ...state, items: state.items.filter(({ id }) => !hidden.has(id)) });
  }
  listeners.forEach((listener) => listener());
}
