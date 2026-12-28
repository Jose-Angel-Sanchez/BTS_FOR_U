'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';

type Theme = 'dark' | 'light';

const KEY = 'bts.theme';
const CHANGE = 'bts-theme';

const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

function applyTheme(next: Theme): void {
  document.documentElement.dataset.theme = next;
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(listener: () => void): () => void {
  window.addEventListener(CHANGE, listener);
  return () => window.removeEventListener(CHANGE, listener);
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribe, currentTheme, () => 'dark');

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) applyTheme(event.newValue === 'light' ? 'light' : 'dark');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  const label = next === 'light' ? 'Usar tema claro' : 'Usar tema oscuro';

  return (
    <button
      type="button"
      className="btn btn-icon"
      aria-label={label}
      title={label}
      onClick={() => {
        applyTheme(next);
        try {
          localStorage.setItem(KEY, next);
        } catch {
          return;
        }
      }}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  );
}
