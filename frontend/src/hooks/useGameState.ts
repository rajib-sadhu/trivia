import { useState, useCallback, useRef, useEffect } from 'react';
import { db, fetchQuestions, fetchCategories } from '../utils/api';
import {
  generateRoomCode,
  getPlayerId,
  decodeHTML,
  calculatePoints,
} from '../utils/helpers';
import type {
  RoomData,
  GameScreen,
  Player,
  TriviaQuestion,
  GameSettings,
  Category,
} from '../utils/types';

const DEFAULT_SETTINGS: GameSettings = {
  numQuestions: 10,
  timePerQuestion: 15,
  category: 0,
  difficulty: 'any',
};

export function useGameState() {
  const [screen, setScreen] = useState<GameScreen>('home');
  const [roomCode, setRoomCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [room, setRoom] = useState<RoomData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const playerId = getPlayerId();
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const roomRef = useRef(room);
  roomRef.current = room;
  const isHost = room?.host === playerId;

  const startPolling = useCallback((code: string) => {
    if (pollRef.current) clearInterval(pollRef.current);
    const poll = async () => {
      try {
        const data = await db.get(`/rooms/${code}`);
        if (data) setRoom(data);
      } catch {
        // silent
      }
    };
    poll();
    pollRef.current = setInterval(poll, 1500);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  useEffect(() => {
    if (room?.nextRoom && room.host !== playerId) {
      stopPolling();
      const newCode = room.nextRoom;
      setRoomCode(newCode);
      setScreen('lobby');
      startPolling(newCode);
      return;
    }
    if (room?.status === 'question' && screen !== 'question') {
      setScreen('question');
    } else if (room?.status === 'finished' && screen !== 'finished') {
      setScreen('finished');
    }
  }, [room?.status, room?.nextRoom, room?.host, screen, playerId, stopPolling, startPolling]);

  const loadCategories = useCallback(async () => {
    if (categories.length > 0) return;
    try {
      const cats = await fetchCategories();
      setCategories(cats);
    } catch {
      // fallback empty
    }
  }, [categories.length]);

  const createRoom = useCallback(
    async (name: string) => {
      setLoading(true);
      setError('');
      try {
        await loadCategories();
        const code = generateRoomCode();
        const player: Player = {
          nickname: name,
          score: 0,
          streak: 0,
          answers: {},
          lifelines: { fifty: true, skip: true },
        };
        const roomData: RoomData = {
          host: playerId,
          status: 'lobby',
          settings: DEFAULT_SETTINGS,
          currentQuestion: 0,
          createdAt: Date.now(),
          players: { [playerId]: player },
        };
        await db.put(`/rooms/${code}`, roomData);
        setRoomCode(code);
        setNickname(name);
        setRoom(roomData);
        setScreen('lobby');
        startPolling(code);
      } catch (e) {
        setError('Failed to create room. Check your connection.');
      } finally {
        setLoading(false);
      }
    },
    [playerId, loadCategories, startPolling]
  );

  const joinRoom = useCallback(
    async (code: string, name: string) => {
      setLoading(true);
      setError('');
      try {
        code = code.toUpperCase().trim();
        const existing = await db.get(`/rooms/${code}`);
        if (!existing) {
          setError('Room not found. Check the code and try again.');
          return;
        }
        if (existing.status !== 'lobby') {
          setError('Game already in progress.');
          return;
        }
        const playerCount = existing.players
          ? Object.keys(existing.players).length
          : 0;
        if (playerCount >= 8) {
          setError('Room is full (max 8 players).');
          return;
        }
        const player: Player = {
          nickname: name,
          score: 0,
          streak: 0,
          answers: {},
          lifelines: { fifty: true, skip: true },
        };
        await db.put(`/rooms/${code}/players/${playerId}`, player);
        await loadCategories();
        setRoomCode(code);
        setNickname(name);
        const updated = await db.get(`/rooms/${code}`);
        setRoom(updated);
        setScreen('lobby');
        startPolling(code);
      } catch {
        setError('Failed to join room.');
      } finally {
        setLoading(false);
      }
    },
    [playerId, loadCategories, startPolling]
  );

  const updateSettings = useCallback(
    async (settings: Partial<GameSettings>) => {
      if (!isHost) return;
      try {
        await db.patch(`/rooms/${roomCode}/settings`, settings);
      } catch {
        // silent
      }
    },
    [isHost, roomCode]
  );

  const startGame = useCallback(async () => {
    const r = roomRef.current;
    if (!isHost || !r) return;
    setLoading(true);
    try {
      const s = r.settings;
      const rawQuestions = await fetchQuestions(
        s.numQuestions,
        s.category,
        s.difficulty
      );
      const questions: TriviaQuestion[] = rawQuestions.map(
        (q: {
          question: string;
          correct_answer: string;
          incorrect_answers: string[];
          category: string;
          difficulty: string;
        }) => ({
          question: decodeHTML(q.question),
          correct: decodeHTML(q.correct_answer),
          incorrect: q.incorrect_answers.map(decodeHTML),
          category: decodeHTML(q.category),
          difficulty: q.difficulty,
        })
      );

      const resetPlayers: Record<string, Partial<Player>> = {};
      if (r.players) {
        for (const pid of Object.keys(r.players)) {
          resetPlayers[`players/${pid}/score`] = 0 as unknown as Partial<Player>;
          resetPlayers[`players/${pid}/streak`] = 0 as unknown as Partial<Player>;
          resetPlayers[`players/${pid}/answers`] = {} as unknown as Partial<Player>;
          resetPlayers[`players/${pid}/lifelines`] = {
            fifty: true,
            skip: true,
          } as unknown as Partial<Player>;
        }
      }

      await db.patch(`/rooms/${roomCode}`, {
        questions,
        currentQuestion: 0,
        status: 'question',
        questionStartTime: Date.now(),
        ...resetPlayers,
      });
    } catch (e) {
      setError('Failed to start game. Try again.');
    } finally {
      setLoading(false);
    }
  }, [isHost, roomCode]);

  const submitAnswer = useCallback(
    async (answer: string, timeMs: number) => {
      const r = roomRef.current;
      if (!r) return;
      const qIndex = r.currentQuestion;
      const question = r.questions?.[qIndex];
      if (!question) return;

      const correct = answer === question.correct;
      const currentPlayer = r.players?.[playerId];
      const newStreak = correct ? (currentPlayer?.streak ?? 0) + 1 : 0;
      const totalTimeMs = r.settings.timePerQuestion * 1000;
      const timeRemaining = Math.max(0, totalTimeMs - timeMs);
      const points = calculatePoints(correct, timeRemaining, totalTimeMs, newStreak);

      await db.put(`/rooms/${roomCode}/players/${playerId}/answers/${qIndex}`, {
        answer,
        timeMs,
        correct,
        points,
      });
      await db.patch(`/rooms/${roomCode}/players/${playerId}`, {
        streak: newStreak,
        score: (currentPlayer?.score ?? 0) + points,
      });
    },
    [roomCode, playerId]
  );

  const useLifeline = useCallback(
    async (type: 'fifty' | 'skip') => {
      await db.put(
        `/rooms/${roomCode}/players/${playerId}/lifelines/${type}`,
        false
      );
    },
    [roomCode, playerId]
  );

  const skipQuestion = useCallback(async () => {
    const room = roomRef.current;
    if (!room) return;
    const qIndex = room.currentQuestion;
    await db.put(`/rooms/${roomCode}/players/${playerId}/answers/${qIndex}`, {
      answer: '__skipped__',
      timeMs: 0,
      correct: false,
      points: 0,
    });
    await useLifeline('skip');
  }, [roomCode, playerId, useLifeline]);

  const advanceQuestion = useCallback(async () => {
    const r = roomRef.current;
    if (!isHost || !r) return;
    const next = r.currentQuestion + 1;
    const total = r.questions?.length ?? 0;
    if (next >= total) {
      await db.patch(`/rooms/${roomCode}`, { status: 'finished' });
    } else {
      await db.patch(`/rooms/${roomCode}`, {
        currentQuestion: next,
        status: 'question',
        questionStartTime: Date.now(),
      });
    }
  }, [isHost, roomCode]);

  const deleteRoom = useCallback(
    async (code: string) => {
      try {
        await db.delete(`/rooms/${code}`);
      } catch {
        // silent
      }
    },
    []
  );

  const playAgain = useCallback(async () => {
    const room = roomRef.current;
    if (!isHost || !room) return;
    stopPolling();

    const oldCode = roomCode;
    const newCode = generateRoomCode();

    const freshPlayers: Record<string, Player> = {};
    if (room.players) {
      for (const [pid, p] of Object.entries(room.players)) {
        freshPlayers[pid] = {
          nickname: p.nickname,
          score: 0,
          streak: 0,
          answers: {},
          lifelines: { fifty: true, skip: true },
        };
      }
    }

    const newRoom: RoomData = {
      host: playerId,
      status: 'lobby',
      settings: room.settings,
      currentQuestion: 0,
      createdAt: Date.now(),
      players: freshPlayers,
    };

    await db.put(`/rooms/${newCode}`, newRoom);
    await db.patch(`/rooms/${oldCode}`, { nextRoom: newCode });

    setRoomCode(newCode);
    setRoom(newRoom);
    setScreen('lobby');
    startPolling(newCode);

    setTimeout(() => deleteRoom(oldCode), 5000);
  }, [isHost, roomCode, playerId, stopPolling, startPolling, deleteRoom]);

  const leaveRoom = useCallback(async () => {
    stopPolling();
    const r = roomRef.current;
    const code = roomCode;
    try {
      const playerIds = r?.players ? Object.keys(r.players) : [];
      const remainingCount = playerIds.filter((id) => id !== playerId).length;
      if (remainingCount === 0 || r?.host === playerId) {
        await deleteRoom(code);
      } else {
        await db.delete(`/rooms/${code}/players/${playerId}`);
      }
    } catch {
      // silent
    }
    setScreen('home');
    setRoom(null);
    setRoomCode('');
    setError('');
  }, [roomCode, playerId, stopPolling, deleteRoom]);

  return {
    screen,
    roomCode,
    nickname,
    room,
    categories,
    error,
    loading,
    playerId,
    isHost,
    setError,
    createRoom,
    joinRoom,
    updateSettings,
    startGame,
    submitAnswer,
    useLifeline,
    skipQuestion,
    advanceQuestion,
    playAgain,
    leaveRoom,
  };
}
