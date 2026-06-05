import { useState } from 'react';

interface Props {
  onCreateRoom: (nickname: string) => void;
  onJoinRoom: (code: string, nickname: string) => void;
  error: string;
  loading: boolean;
  onNavigate: (page: 'about' | 'privacy' | 'terms') => void;
}

export default function HomeScreen({
  onCreateRoom,
  onJoinRoom,
  error,
  loading,
  onNavigate,
}: Props) {
  const [nickname, setNickname] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<'menu' | 'join'>('menu');

  const validNick = nickname.trim().length >= 2;

  return (
    <div className="screen home-screen">
      <div className="logo-area">
        <div className="logo-icon">?</div>
        <h1 className="logo-title">Trivia Battle</h1>
        <p className="logo-subtitle">Challenge your friends in real-time!</p>
      </div>

      <div className="card home-card">
        <input
          type="text"
          className="input"
          placeholder="Enter your nickname"
          maxLength={16}
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          autoFocus
        />

        {error && <div className="error-msg">{error}</div>}

        {mode === 'menu' ? (
          <div className="btn-group">
            <button
              className="btn btn-primary"
              disabled={!validNick || loading}
              onClick={() => onCreateRoom(nickname.trim())}
            >
              {loading ? 'Creating...' : 'Create Room'}
            </button>
            <button
              className="btn btn-secondary"
              disabled={!validNick}
              onClick={() => setMode('join')}
            >
              Join Room
            </button>
          </div>
        ) : (
          <div className="btn-group">
            <input
              type="text"
              className="input code-input"
              placeholder="Room code (e.g. ABCD)"
              maxLength={4}
              value={joinCode}
              onChange={(e) =>
                setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))
              }
              autoFocus
            />
            <button
              className="btn btn-primary"
              disabled={joinCode.length !== 4 || !validNick || loading}
              onClick={() => onJoinRoom(joinCode, nickname.trim())}
            >
              {loading ? 'Joining...' : 'Join Game'}
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setMode('menu');
                setJoinCode('');
              }}
            >
              Back
            </button>
          </div>
        )}
      </div>

      <footer className="home-footer">
        <p>Powered by Open Trivia Database</p>
        <nav className="footer-links">
          <button onClick={() => onNavigate('about')}>About</button>
          <span className="footer-dot">&middot;</span>
          <button onClick={() => onNavigate('privacy')}>Privacy Policy</button>
          <span className="footer-dot">&middot;</span>
          <button onClick={() => onNavigate('terms')}>Terms of Service</button>
        </nav>
      </footer>
    </div>
  );
}
