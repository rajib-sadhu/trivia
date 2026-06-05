export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function generatePlayerId(): string {
  return 'p_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

export function getPlayerId(): string {
  let id = sessionStorage.getItem('trivia_player_id');
  if (!id) {
    id = generatePlayerId();
    sessionStorage.setItem('trivia_player_id', id);
  }
  return id;
}

export function decodeHTML(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.documentElement.textContent || html;
}

export function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function calculatePoints(
  correct: boolean,
  timeRemainingMs: number,
  totalTimeMs: number,
  streak: number
): number {
  if (!correct) return 0;
  const base = 1000;
  const speedBonus = Math.floor(500 * (timeRemainingMs / totalTimeMs));
  const multiplier = streak >= 3 ? 1.5 : 1;
  return Math.floor((base + speedBonus) * multiplier);
}
