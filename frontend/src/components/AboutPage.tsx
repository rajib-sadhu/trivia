interface Props {
  onBack: () => void;
}

export default function AboutPage({ onBack }: Props) {
  return (
    <div className="screen legal-screen">
      <div className="card legal-card">
        <button className="btn btn-ghost legal-back" onClick={onBack}>
          &larr; Back to Game
        </button>

        <h1 className="legal-title">About Trivia Battle</h1>

        <section className="legal-section">
          <h2>What is Trivia Battle?</h2>
          <p>
            Trivia Battle is a free, real-time multiplayer trivia quiz game that
            you can play with friends directly in your browser. No downloads, no
            sign-ups — just pick a nickname, create a room, share the code, and
            start competing!
          </p>
        </section>

        <section className="legal-section">
          <h2>How to Play</h2>
          <ol>
            <li>
              <strong>Create a Room:</strong> Enter your nickname and click
              "Create Room." You'll get a 4-letter room code.
            </li>
            <li>
              <strong>Invite Friends:</strong> Share the room code with your
              friends. They enter it on the home screen to join.
            </li>
            <li>
              <strong>Pick Settings:</strong> The host chooses the trivia
              category, difficulty, and number of questions.
            </li>
            <li>
              <strong>Answer Fast:</strong> Questions appear for everyone at the
              same time. The faster you answer correctly, the more points you
              earn!
            </li>
            <li>
              <strong>Use Lifelines:</strong> Stuck? Use the 50/50 lifeline to
              eliminate two wrong answers, or skip a question entirely.
            </li>
            <li>
              <strong>Win!</strong> After all questions, the player with the
              highest score wins. Earn badges for speed, streaks, and
              comebacks!
            </li>
          </ol>
        </section>

        <section className="legal-section">
          <h2>Scoring</h2>
          <ul>
            <li>
              <strong>Base Points:</strong> 1,000 points for each correct
              answer
            </li>
            <li>
              <strong>Speed Bonus:</strong> Answer faster to earn up to 500
              extra points
            </li>
            <li>
              <strong>Streak Bonus:</strong> Consecutive correct answers build
              your streak multiplier
            </li>
            <li>
              <strong>Difficulty Multiplier:</strong> Hard questions are worth
              more than easy ones
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>Features</h2>
          <ul>
            <li>2-8 players per room</li>
            <li>25+ trivia categories</li>
            <li>Easy, Medium, and Hard difficulty levels</li>
            <li>Real-time live scoreboard</li>
            <li>Lifelines: 50/50 and Skip</li>
            <li>Awards and badges after each game</li>
            <li>Works on desktop and mobile</li>
            <li>No account required — completely free!</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>Credits</h2>
          <p>
            Trivia questions are powered by the{' '}
            <a
              href="https://opentdb.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Trivia Database
            </a>
            , a free community-contributed trivia question database.
          </p>
        </section>

        <section className="legal-section">
          <h2>Contact</h2>
          <p>
            Have feedback, found a bug, or want to suggest a feature? Reach out
            at:{' '}
            <a href="mailto:rajib@digineo.co.in">rajib@digineo.co.in</a>
          </p>
        </section>
      </div>
    </div>
  );
}
