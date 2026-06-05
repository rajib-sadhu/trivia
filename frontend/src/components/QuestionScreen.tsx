import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { RoomData, TriviaQuestion } from '../utils/types';
import { shuffleArray } from '../utils/helpers';

interface Props {
  room: RoomData;
  playerId: string;
  isHost: boolean;
  onSubmitAnswer: (answer: string, timeMs: number) => void;
  onUseLifeline: (type: 'fifty' | 'skip') => void;
  onSkipQuestion: () => void;
  onAdvanceQuestion: () => void;
}

export default function QuestionScreen({
  room,
  playerId,
  isHost,
  onSubmitAnswer,
  onUseLifeline,
  onSkipQuestion,
  onAdvanceQuestion,
}: Props) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [mobileScoresOpen, setMobileScoresOpen] = useState(false);
  const startTimeRef = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevQuestionRef = useRef(-1);
  const answeredRef = useRef(false);
  const hasAdvancedRef = useRef(false);

  const qIndex = room.currentQuestion;
  const question: TriviaQuestion | undefined = room.questions?.[qIndex];
  const totalTime = room.settings.timePerQuestion;
  const totalTimeMs = totalTime * 1000;
  const player = room.players?.[playerId];
  const hasAnswered = !!player?.answers?.[qIndex];

  const choices = useMemo(() => {
    if (!question) return [];
    return shuffleArray([question.correct, ...question.incorrect]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex]);

  const rankedPlayers = useMemo(() => {
    if (!room.players) return [];
    return Object.entries(room.players)
      .map(([id, p]) => ({ id, nickname: p.nickname, score: p.score, streak: p.streak }))
      .sort((a, b) => b.score - a.score);
  }, [room.players]);

  const myRank = useMemo(() => {
    const idx = rankedPlayers.findIndex((p) => p.id === playerId);
    return idx >= 0 ? idx + 1 : 0;
  }, [rankedPlayers, playerId]);

  const allAnswered = useMemo(() => {
    if (!room.players) return false;
    return Object.entries(room.players).every(
      ([, p]) => !!p.answers?.[qIndex]
    );
  }, [room.players, qIndex]);

  useEffect(() => {
    if (qIndex !== prevQuestionRef.current) {
      prevQuestionRef.current = qIndex;
      setSelectedAnswer(null);
      setEliminated([]);
      setAnswered(false);
      setTimeElapsed(0);
      setMobileScoresOpen(false);
      startTimeRef.current = room.questionStartTime || Date.now();
      hasAdvancedRef.current = false;
    }
  }, [qIndex, room.questionStartTime]);

  useEffect(() => {
    answeredRef.current = answered || hasAnswered;
  }, [answered, hasAnswered]);

  // Auto-advance when all players answered (host only)
  useEffect(() => {
    if (!isHost || !allAnswered || hasAdvancedRef.current) return;
    hasAdvancedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    // Force show correct answer state
    setAnswered(true);
    setTimeElapsed(totalTimeMs);
    setTimeout(() => onAdvanceQuestion(), 3000);
  }, [allAnswered, isHost, onAdvanceQuestion, totalTimeMs]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      setTimeElapsed(elapsed);
      if (elapsed >= totalTimeMs) {
        if (timerRef.current) clearInterval(timerRef.current);
        if (!answeredRef.current) {
          setAnswered(true);
          onSubmitAnswer('__timeout__', totalTimeMs);
        }
        if (isHost && !hasAdvancedRef.current) {
          hasAdvancedRef.current = true;
          setTimeout(() => onAdvanceQuestion(), 3000);
        }
      }
    }, 50);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [qIndex, isHost, totalTimeMs, onSubmitAnswer, onAdvanceQuestion]);

  const handleAnswer = useCallback(
    (answer: string) => {
      if (answered || hasAnswered) return;
      const timeMs = Date.now() - startTimeRef.current;
      setSelectedAnswer(answer);
      setAnswered(true);
      onSubmitAnswer(answer, timeMs);
    },
    [answered, hasAnswered, onSubmitAnswer]
  );

  const handleFiftyFifty = useCallback(() => {
    if (!question || !player?.lifelines?.fifty) return;
    const wrongAnswers = question.incorrect.filter(
      (a) => !eliminated.includes(a)
    );
    const toRemove = shuffleArray(wrongAnswers).slice(0, 2);
    setEliminated(toRemove);
    onUseLifeline('fifty');
  }, [question, player, eliminated, onUseLifeline]);

  const handleSkip = useCallback(() => {
    if (!player?.lifelines?.skip || answered || hasAnswered) return;
    setAnswered(true);
    onSkipQuestion();
  }, [player, answered, hasAnswered, onSkipQuestion]);

  if (!question) return <div className="screen">Loading question...</div>;

  const timeRemaining = Math.max(0, totalTimeMs - timeElapsed);
  const timerPercent = (timeRemaining / totalTimeMs) * 100;
  const timerColor =
    timerPercent > 50 ? 'timer-green' : timerPercent > 25 ? 'timer-yellow' : 'timer-red';
  const isTimedOut = timeElapsed >= totalTimeMs || allAnswered;
  const showCorrect = answered || hasAnswered || isTimedOut;

  const answeredCount = room.players
    ? Object.values(room.players).filter((p) => !!p.answers?.[qIndex]).length
    : 0;
  const totalPlayers = room.players ? Object.keys(room.players).length : 0;

  return (
    <div className="game-layout">
      {/* Mobile: compact top score bar */}
      <div className="mobile-score-bar" onClick={() => setMobileScoresOpen(!mobileScoresOpen)}>
        <div className="msb-left">
          <span className="msb-rank">#{myRank}</span>
          <span className="msb-name">{player?.nickname}</span>
        </div>
        <div className="msb-right">
          <span className="msb-score">{player?.score.toLocaleString() ?? 0}</span>
          <span className={`msb-toggle ${mobileScoresOpen ? 'msb-toggle-open' : ''}`}>&#9660;</span>
        </div>
      </div>

      {/* Mobile: dropdown leaderboard */}
      {mobileScoresOpen && (
        <div className="mobile-scores-dropdown">
          {rankedPlayers.map((p, i) => (
            <div
              key={p.id}
              className={`msd-row ${p.id === playerId ? 'msd-row-me' : ''}`}
            >
              <span className="msd-rank">#{i + 1}</span>
              <span className="msd-name">
                {p.nickname}
                {p.streak >= 3 && <span className="streak-badge">🔥{p.streak}</span>}
              </span>
              <span className="msd-score">{p.score.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      <div className="game-main">
        {/* Ad slot: top banner */}
        <div className="ad-slot ad-slot-top" data-ad="top-banner" />

        <div className="screen question-screen">
          <div className="question-header">
            <span className="question-counter">
              Question {qIndex + 1} of {room.questions?.length ?? 0}
            </span>
            <div className="question-header-right">
              <div className="question-badges">
                <span className="badge badge-category">{question.category}</span>
                <span className={`badge badge-difficulty badge-${question.difficulty}`}>
                  {question.difficulty}
                </span>
              </div>
              <span className="answered-count">{answeredCount}/{totalPlayers}</span>
            </div>
          </div>

          <div className="timer-bar-container">
            <div
              className={`timer-bar ${timerColor}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
          <div className="timer-text">{Math.ceil(timeRemaining / 1000)}s</div>

          <div className="card question-card">
            <h2 className="question-text">{question.question}</h2>

            <div className="choices-grid">
              {choices.map((choice, i) => {
                const isEliminated = eliminated.includes(choice);
                const isCorrect = choice === question.correct;
                const isSelected = selectedAnswer === choice;
                let cls = 'btn btn-choice';
                if (isEliminated) cls += ' eliminated';
                if (showCorrect && isCorrect) cls += ' correct';
                if (showCorrect && isSelected && !isCorrect) cls += ' wrong';
                if (isSelected) cls += ' selected';

                return (
                  <button
                    key={i}
                    className={cls}
                    disabled={showCorrect || isEliminated}
                    onClick={() => handleAnswer(choice)}
                  >
                    <span className="choice-letter">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {choice}
                  </button>
                );
              })}
            </div>

            <div className="lifelines">
              <button
                className="btn btn-lifeline"
                disabled={!player?.lifelines?.fifty || showCorrect}
                onClick={handleFiftyFifty}
              >
                50/50
                {!player?.lifelines?.fifty && <span className="lifeline-used">Used</span>}
              </button>
              <button
                className="btn btn-lifeline"
                disabled={!player?.lifelines?.skip || showCorrect}
                onClick={handleSkip}
              >
                Skip
                {!player?.lifelines?.skip && <span className="lifeline-used">Used</span>}
              </button>
            </div>

            {showCorrect && (
              <div className="answer-feedback">
                {selectedAnswer === question.correct ? (
                  <span className="feedback-correct">
                    Correct! +{player?.answers?.[qIndex]?.points ?? 0} pts
                  </span>
                ) : selectedAnswer === '__skipped__' ||
                  player?.answers?.[qIndex]?.answer === '__skipped__' ? (
                  <span className="feedback-skip">Skipped - Streak preserved</span>
                ) : (
                  <span className="feedback-wrong">
                    {!selectedAnswer && !hasAnswered ? "Time's up!" : 'Wrong!'} The answer
                    was: {question.correct}
                  </span>
                )}
                <div className="next-hint">
                  {allAnswered ? 'Everyone answered! Next in 3s...' : 'Next question in 3s...'}
                </div>
              </div>
            )}
          </div>

          {/* Ad slot: below question on mobile */}
          <div className="ad-slot ad-slot-bottom-mobile" data-ad="mobile-bottom" />
        </div>
      </div>

      {/* Desktop sidebar: live leaderboard + ad */}
      <div className="game-sidebar">
        <div className="sidebar-leaderboard">
          <h3 className="sidebar-title">Live Scores</h3>
          <div className="sidebar-players">
            {rankedPlayers.map((p, i) => (
              <div
                key={p.id}
                className={`sidebar-player ${p.id === playerId ? 'sidebar-player-me' : ''}`}
              >
                <span className="sidebar-rank">#{i + 1}</span>
                <span className="sidebar-name">
                  {p.nickname}
                  {p.streak >= 3 && <span className="streak-badge">🔥{p.streak}</span>}
                </span>
                <span className="sidebar-score">{p.score.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ad slot: sidebar */}
        <div className="ad-slot ad-slot-sidebar" data-ad="sidebar-ad" />
      </div>
    </div>
  );
}
