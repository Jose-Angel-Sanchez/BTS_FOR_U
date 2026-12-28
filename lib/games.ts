export type GameId = 'trivia' | 'integrantes' | 'linea' | 'bloques' | 'puzzle';

export interface GameInfo {
  id: GameId;
  name: string;
  hint: string;
  color: string;
  best: (value: number) => string;
}

export const GAMES: GameInfo[] = [
  { id: 'trivia', name: 'Trivia', hint: 'Diez preguntas contra el reloj', color: 'var(--butter)', best: (value) => `${value} puntos` },
  { id: 'integrantes', name: '¿Quién es?', hint: 'La foto se aclara y los puntos bajan', color: 'var(--coral)', best: (value) => `${value} puntos` },
  { id: 'linea', name: 'Línea del tiempo', hint: 'Ordena las canciones por año', color: 'var(--mint)', best: (value) => `${value} de 10` },
  { id: 'bloques', name: 'Rompe bloques', hint: 'Limpia el tablero y descubre la foto', color: 'var(--sky)', best: (value) => `${value} puntos` },
  { id: 'puzzle', name: 'Puzzle', hint: 'Arma una foto distinta cada vez', color: 'var(--lilac)', best: (value) => (value === 1 ? '1 armado' : `${value} armados`) },
];

export const gameById = (id: string): GameInfo | undefined => GAMES.find((game) => game.id === id);

export const formatTime = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
