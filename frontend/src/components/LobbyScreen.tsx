import type { RoomData, Category, GameSettings } from '../utils/types';

interface Props {
  roomCode: string;
  room: RoomData;
  isHost: boolean;
  categories: Category[];
  loading: boolean;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  onStartGame: () => void;
  onLeave: () => void;
}

export default function LobbyScreen({
  roomCode,
  room,
  isHost,
  categories,
  loading,
  onUpdateSettings,
  onStartGame,
  onLeave,
}: Props) {
  const players = room.players ? Object.values(room.players) : [];
  const canStart = isHost && players.length >= 2;
  const s = room.settings;

  return (
    <div className="screen lobby-screen">
      <div className="card">
        <div className="room-code-display">
          <span className="room-code-label">Room Code</span>
          <span className="room-code">{roomCode}</span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigator.clipboard.writeText(roomCode)}
          >
            Copy
          </button>
        </div>

        <div className="players-list">
          <h3>Players ({players.length}/8)</h3>
          <div className="player-chips">
            {players.map((p, i) => (
              <div key={i} className="player-chip">
                <span className="player-avatar">
                  {p.nickname[0].toUpperCase()}
                </span>
                {p.nickname}
                {room.host ===
                  Object.keys(room.players)[
                    Object.values(room.players).indexOf(p)
                  ] && <span className="host-badge">HOST</span>}
              </div>
            ))}
          </div>
          {players.length < 2 && (
            <p className="waiting-text">Waiting for more players to join...</p>
          )}
        </div>

        {isHost && (
          <div className="settings-panel">
            <h3>Game Settings</h3>
            <div className="settings-grid">
              <label>
                Questions
                <select
                  value={s.numQuestions}
                  onChange={(e) =>
                    onUpdateSettings({ numQuestions: Number(e.target.value) })
                  }
                >
                  {[5, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Time (sec)
                <select
                  value={s.timePerQuestion}
                  onChange={(e) =>
                    onUpdateSettings({
                      timePerQuestion: Number(e.target.value),
                    })
                  }
                >
                  {[10, 15, 20, 30].map((n) => (
                    <option key={n} value={n}>
                      {n}s
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Category
                <select
                  value={s.category}
                  onChange={(e) =>
                    onUpdateSettings({ category: Number(e.target.value) })
                  }
                >
                  <option value={0}>Any Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Difficulty
                <select
                  value={s.difficulty}
                  onChange={(e) =>
                    onUpdateSettings({ difficulty: e.target.value })
                  }
                >
                  <option value="any">Any</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {!isHost && (
          <div className="settings-panel">
            <h3>Game Settings</h3>
            <p className="settings-readonly">
              {s.numQuestions} questions &middot; {s.timePerQuestion}s per
              question &middot;{' '}
              {s.difficulty === 'any' ? 'Any difficulty' : s.difficulty}
            </p>
          </div>
        )}

        <div className="btn-group">
          {isHost && (
            <button
              className="btn btn-primary btn-lg"
              disabled={!canStart || loading}
              onClick={onStartGame}
            >
              {loading
                ? 'Loading Questions...'
                : !canStart
                  ? 'Need 2+ Players'
                  : 'Start Game'}
            </button>
          )}
          <button className="btn btn-ghost" onClick={onLeave}>
            Leave Room
          </button>
        </div>
      </div>
    </div>
  );
}
