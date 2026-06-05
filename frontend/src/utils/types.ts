export interface Player {
  nickname: string;
  score: number;
  streak: number;
  answers: Record<number, AnswerRecord>;
  lifelines: {
    fifty: boolean;
    skip: boolean;
  };
}

export interface AnswerRecord {
  answer: string;
  timeMs: number;
  correct: boolean;
  points: number;
}

export interface TriviaQuestion {
  question: string;
  correct: string;
  incorrect: string[];
  category: string;
  difficulty: string;
}

export interface GameSettings {
  numQuestions: number;
  timePerQuestion: number;
  category: number;
  difficulty: string;
}

export interface RoomData {
  host: string;
  status: 'lobby' | 'question' | 'finished';
  settings: GameSettings;
  currentQuestion: number;
  createdAt: number;
  questions?: TriviaQuestion[];
  players: Record<string, Player>;
  questionStartTime?: number;
  nextRoom?: string;
}

export interface Category {
  id: number;
  name: string;
}

export type GameScreen = 'home' | 'lobby' | 'question' | 'finished';
