import { useMemo, useEffect, useRef } from 'react';
import type { RoomData } from '../utils/types';

interface Props {
  room: RoomData;
  isHost: boolean;
  onPlayAgain: () => void;
  onLeave: () => void;
}

interface FinalPlayer {
  id: string;
  nickname: string;
  score: number;
  rank: number;
  totalCorrect: number;
  totalQuestions: number;
  maxStreak: number;
  totalSpeedBonus: number;
  firstRank: number;
}

export default function EndGameScreen({
  room,
  isHost,
  onPlayAgain,
  onLeave,
}: Props) {
  const confettiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!confettiRef.current) return;
    const container = confettiRef.current;
    const colors = ['#f43f5e', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];
    for (let i = 0; i < 80; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 3}s`;
      piece.style.animationDuration = `${2 + Math.random() * 3}s`;
      container.appendChild(piece);
    }
    return () => {
      container.innerHTML = '';
    };
  }, []);

  const { ranked, badges } = useMemo(() => {
    if (!room.players) return { ranked: [] as FinalPlayer[], badges: {} as Record<string, string[]> };

    const totalQ = room.questions?.length ?? 0;
    const entries: FinalPlayer[] = Object.entries(room.players).map(
      ([id, p]) => {
        const answers = p.answers ?? {};
        let totalCorrect = 0;
        let totalSpeedBonus = 0;
        let maxStreak = 0;
        let currentStreak = 0;

        for (let i = 0; i < totalQ; i++) {
          const a = answers[i];
          if (a?.correct) {
            totalCorrect++;
            currentStreak++;
            if (currentStreak > maxStreak) maxStreak = currentStreak;
            const base = 1000;
            totalSpeedBonus += Math.max(0, (a.points ?? 0) - base);
          } else if (a?.answer !== '__skipped__') {
            currentStreak = 0;
          }
        }

        return {
          id,
          nickname: p.nickname,
          score: p.score,
          rank: 0,
          totalCorrect,
          totalQuestions: totalQ,
          maxStreak,
          totalSpeedBonus,
          firstRank: 0,
        };
      }
    );

    // first-question ranks
    const firstQScores = entries.map((e) => {
      const a = room.players[e.id]?.answers?.[0];
      return { id: e.id, pts: a?.points ?? 0 };
    });
    firstQScores.sort((a, b) => b.pts - a.pts);
    firstQScores.forEach((s, i) => {
      const e = entries.find((x) => x.id === s.id);
      if (e) e.firstRank = i + 1;
    });

    entries.sort((a, b) => b.score - a.score);
    entries.forEach((e, i) => (e.rank = i + 1));

    const b: Record<string, string[]> = {};
    const addBadge = (id: string, badge: string) => {
      if (!b[id]) b[id] = [];
      b[id].push(badge);
    };

    if (entries.length > 0) addBadge(entries[0].id, '🏆 Champion');

    let fastestId = '';
    let maxSpeedBonus = 0;
    let longestStreakId = '';
    let longestStreak = 0;

    for (const e of entries) {
      if (e.totalSpeedBonus > maxSpeedBonus) {
        maxSpeedBonus = e.totalSpeedBonus;
        fastestId = e.id;
      }
      if (e.maxStreak > longestStreak) {
        longestStreak = e.maxStreak;
        longestStreakId = e.id;
      }
      if (e.totalCorrect === e.totalQuestions && e.totalQuestions > 0) {
        addBadge(e.id, '🎯 Perfectionist');
      }
    }

    if (fastestId) addBadge(fastestId, '⚡ Fastest Finger');
    if (longestStreakId && longestStreak >= 3)
      addBadge(longestStreakId, '🔥 On Fire');

    let biggestJump = 0;
    let comebackId = '';
    for (const e of entries) {
      const jump = e.firstRank - e.rank;
      if (jump > biggestJump) {
        biggestJump = jump;
        comebackId = e.id;
      }
    }
    if (comebackId && biggestJump > 0)
      addBadge(comebackId, '💪 Comeback Kid');

    return { ranked: entries, badges: b };
  }, [room.players, room.questions]);

  const podium = ranked.slice(0, 3);

  return (
    <div className="screen end-screen">
      <div className="confetti-container" ref={confettiRef} />

      <h1 className="end-title">Game Over!</h1>

      <div className="podium">
        {podium[1] && (
          <div className="podium-slot podium-2">
            <div className="podium-avatar">{podium[1].nickname[0]}</div>
            <div className="podium-name">{podium[1].nickname}</div>
            <div className="podium-score">
              {podium[1].score.toLocaleString()}
            </div>
            <div className="podium-block">2nd</div>
          </div>
        )}
        {podium[0] && (
          <div className="podium-slot podium-1">
            <div className="podium-crown">👑</div>
            <div className="podium-avatar">{podium[0].nickname[0]}</div>
            <div className="podium-name">{podium[0].nickname}</div>
            <div className="podium-score">
              {podium[0].score.toLocaleString()}
            </div>
            <div className="podium-block">1st</div>
          </div>
        )}
        {podium[2] && (
          <div className="podium-slot podium-3">
            <div className="podium-avatar">{podium[2].nickname[0]}</div>
            <div className="podium-name">{podium[2].nickname}</div>
            <div className="podium-score">
              {podium[2].score.toLocaleString()}
            </div>
            <div className="podium-block">3rd</div>
          </div>
        )}
      </div>

      <div className="badges-section">
        {Object.entries(badges).map(([id, playerBadges]) => {
          const p = ranked.find((r) => r.id === id);
          if (!p) return null;
          return (
            <div key={id} className="badge-row">
              <span className="badge-player">{p.nickname}</span>
              {playerBadges.map((badge, i) => (
                <span key={i} className="badge badge-award">
                  {badge}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      {/* Ad slot: end game */}
      <div className="ad-slot ad-slot-end" data-ad="end-banner" />

      <div className="final-leaderboard card">
        <h3>Final Standings</h3>
        {ranked.map((p) => (
          <div key={p.id} className="final-row">
            <span className="lb-rank">#{p.rank}</span>
            <span className="lb-name">{p.nickname}</span>
            <span className="lb-stats">
              {p.totalCorrect}/{p.totalQuestions} correct
            </span>
            <span className="lb-score">{p.score.toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div className="btn-group">
        {isHost && (
          <button className="btn btn-primary btn-lg" onClick={onPlayAgain}>
            Play Again
          </button>
        )}
        <button className="btn btn-secondary" onClick={onLeave}>
          Leave Room
        </button>
      </div>
    </div>
  );
}
