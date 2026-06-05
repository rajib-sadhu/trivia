import { useEffect, useRef, useMemo } from 'react';
import type { RoomData } from '../utils/types';

interface Props {
  room: RoomData;
  isHost: boolean;
  onNextQuestion: () => void;
}

interface RankedPlayer {
  id: string;
  nickname: string;
  score: number;
  streak: number;
  rank: number;
  prevRank: number;
  lastCorrect: boolean;
  lastPoints: number;
  lastTimeMs: number;
}

export default function LeaderboardScreen({
  room,
  isHost,
  onNextQuestion,
}: Props) {
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isHost) return;
    autoAdvanceRef.current = setTimeout(() => {
      onNextQuestion();
    }, 5000);
    return () => {
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    };
  }, [isHost, onNextQuestion]);

  const ranked = useMemo((): RankedPlayer[] => {
    if (!room.players) return [];
    const qIndex = room.currentQuestion;

    const entries = Object.entries(room.players).map(([id, p]) => {
      const lastAnswer = p.answers?.[qIndex];
      const prevScore =
        Object.entries(p.answers ?? {})
          .filter(([k]) => Number(k) < qIndex)
          .reduce((sum, [, a]) => sum + (a?.points ?? 0), 0);

      return {
        id,
        nickname: p.nickname,
        score: p.score,
        streak: p.streak,
        prevScore,
        lastCorrect: lastAnswer?.correct ?? false,
        lastPoints: lastAnswer?.points ?? 0,
        lastTimeMs: lastAnswer?.timeMs ?? 99999,
      };
    });

    entries.sort((a, b) => b.prevScore - a.prevScore);
    const prevRanks: Record<string, number> = {};
    entries.forEach((e, i) => (prevRanks[e.id] = i + 1));

    entries.sort((a, b) => b.score - a.score);

    return entries.map((e, i) => ({
      ...e,
      rank: i + 1,
      prevRank: prevRanks[e.id] ?? i + 1,
    }));
  }, [room.players, room.currentQuestion]);

  const totalQuestions = room.questions?.length ?? 0;
  const isLastQuestion = room.currentQuestion >= totalQuestions - 1;

  return (
    <div className="screen leaderboard-screen">
      <h2 className="leaderboard-title">
        Leaderboard — After Question {room.currentQuestion + 1}
      </h2>

      <div className="leaderboard-list">
        {ranked.map((p, i) => {
          const rankDiff = p.prevRank - p.rank;
          const rankArrow =
            rankDiff > 0 ? `↑${rankDiff}` : rankDiff < 0 ? `↓${Math.abs(rankDiff)}` : '';
          const rankArrowClass =
            rankDiff > 0 ? 'rank-up' : rankDiff < 0 ? 'rank-down' : '';

          return (
            <div
              key={p.id}
              className={`leaderboard-row ${p.lastCorrect ? 'row-correct' : ''}`}
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <span className="lb-rank">#{p.rank}</span>
              <span className="lb-name">
                {p.nickname}
                {p.streak >= 3 && (
                  <span className="streak-badge">🔥x{p.streak}</span>
                )}
              </span>
              <span className="lb-details">
                {p.lastCorrect && (
                  <span className="lb-points-gained">
                    +{p.lastPoints}
                    {p.lastTimeMs < 3000 && <span className="fastest-tag">⚡</span>}
                  </span>
                )}
                {rankArrow && (
                  <span className={`rank-arrow ${rankArrowClass}`}>
                    {rankArrow}
                  </span>
                )}
              </span>
              <span className="lb-score">{p.score.toLocaleString()}</span>
            </div>
          );
        })}
      </div>

      {isHost && (
        <button
          className="btn btn-primary btn-lg"
          onClick={() => {
            if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
            onNextQuestion();
          }}
        >
          {isLastQuestion ? 'See Final Results' : 'Next Question'}
        </button>
      )}

      {!isHost && (
        <p className="waiting-text">
          {isLastQuestion
            ? 'Waiting for final results...'
            : 'Next question coming up...'}
        </p>
      )}
    </div>
  );
}
