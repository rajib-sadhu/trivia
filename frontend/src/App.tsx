import { useState, useEffect } from 'react';
import { useGameState } from './hooks/useGameState';
import HomeScreen from './components/HomeScreen';
import LobbyScreen from './components/LobbyScreen';
import QuestionScreen from './components/QuestionScreen';
import EndGameScreen from './components/EndGameScreen';
import AboutPage from './components/AboutPage';
import PrivacyPolicyPage from './components/PrivacyPolicyPage';
import TermsOfServicePage from './components/TermsOfServicePage';

type Page = 'game' | 'about' | 'privacy' | 'terms';

function getPageFromHash(): Page {
  const hash = window.location.hash.replace('#/', '').replace('#', '');
  if (hash === 'about') return 'about';
  if (hash === 'privacy') return 'privacy';
  if (hash === 'terms') return 'terms';
  return 'game';
}

export default function App() {
  const game = useGameState();
  const [page, setPage] = useState<Page>(getPageFromHash);

  useEffect(() => {
    const onHashChange = () => setPage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (p: Page) => {
    window.location.hash = p === 'game' ? '' : `/${p}`;
    setPage(p);
    window.scrollTo(0, 0);
  };

  if (page === 'about') return <AboutPage onBack={() => navigateTo('game')} />;
  if (page === 'privacy') return <PrivacyPolicyPage onBack={() => navigateTo('game')} />;
  if (page === 'terms') return <TermsOfServicePage onBack={() => navigateTo('game')} />;

  return (
    <div className="app">
      {game.screen === 'home' && (
        <HomeScreen
          onCreateRoom={game.createRoom}
          onJoinRoom={game.joinRoom}
          error={game.error}
          loading={game.loading}
          onNavigate={navigateTo}
        />
      )}

      {game.screen === 'lobby' && game.room && (
        <LobbyScreen
          roomCode={game.roomCode}
          room={game.room}
          isHost={game.isHost}
          categories={game.categories}
          loading={game.loading}
          onUpdateSettings={game.updateSettings}
          onStartGame={game.startGame}
          onLeave={game.leaveRoom}
        />
      )}

      {game.screen === 'question' && game.room && (
        <QuestionScreen
          room={game.room}
          playerId={game.playerId}
          isHost={game.isHost}
          onSubmitAnswer={game.submitAnswer}
          onUseLifeline={game.useLifeline}
          onSkipQuestion={game.skipQuestion}
          onAdvanceQuestion={game.advanceQuestion}
        />
      )}

      {game.screen === 'finished' && game.room && (
        <EndGameScreen
          room={game.room}
          isHost={game.isHost}
          onPlayAgain={game.playAgain}
          onLeave={game.leaveRoom}
        />
      )}
    </div>
  );
}
