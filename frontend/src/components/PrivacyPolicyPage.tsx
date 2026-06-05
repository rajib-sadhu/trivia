interface Props {
  onBack: () => void;
}

export default function PrivacyPolicyPage({ onBack }: Props) {
  return (
    <div className="screen legal-screen">
      <div className="card legal-card">
        <button className="btn btn-ghost legal-back" onClick={onBack}>
          &larr; Back to Game
        </button>

        <h1 className="legal-title">Privacy Policy</h1>
        <p className="legal-updated">Last updated: June 3, 2026</p>

        <section className="legal-section">
          <h2>1. Information We Collect</h2>
          <p>
            <strong>Nickname:</strong> When you create or join a game room, you
            provide a temporary nickname. This is not linked to any personal
            identity and is deleted when the room expires.
          </p>
          <p>
            <strong>Game Data:</strong> Your answers, scores, and game progress
            are stored temporarily in our real-time database during gameplay and
            automatically deleted after the game session ends.
          </p>
          <p>
            <strong>Cookies &amp; Analytics:</strong> We may use cookies and
            third-party analytics services (such as Google Analytics) to
            understand how visitors use our site. These tools may collect
            information such as your IP address, browser type, and pages visited.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To provide and maintain the trivia game service</li>
            <li>To facilitate real-time multiplayer gameplay</li>
            <li>To improve our service and user experience</li>
            <li>To display relevant advertisements via Google AdSense</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. Third-Party Services</h2>
          <p>We use the following third-party services:</p>
          <ul>
            <li>
              <strong>Google AdSense:</strong> Displays advertisements. Google
              may use cookies to serve ads based on your prior visits to this or
              other websites. You can opt out of personalized advertising at{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Ads Settings
              </a>
              .
            </li>
            <li>
              <strong>Firebase:</strong> Provides real-time database
              functionality for multiplayer gameplay.
            </li>
            <li>
              <strong>Open Trivia Database:</strong> Supplies trivia questions.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>4. Data Retention</h2>
          <p>
            Game room data is temporary and automatically cleaned up after
            sessions end. We do not store personal data long-term. Ad-related
            cookies are managed by Google per their own privacy policies.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Children's Privacy</h2>
          <p>
            Our service is intended for general audiences. We do not knowingly
            collect personal information from children under 13. If you believe a
            child has provided us with personal data, please contact us so we can
            take appropriate action.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Your Rights</h2>
          <p>
            Since we collect minimal data and do not require accounts, there is
            typically no persistent personal data to manage. If you have
            questions about your data, please contact us.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Changes will be
            posted on this page with an updated revision date.
          </p>
        </section>

        <section className="legal-section">
          <h2>8. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy, please contact us
            at:{' '}
            <a href="mailto:rajib@digineo.co.in">rajib@digineo.co.in</a>
          </p>
        </section>
      </div>
    </div>
  );
}
