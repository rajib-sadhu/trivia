interface Props {
  onBack: () => void;
}

export default function TermsOfServicePage({ onBack }: Props) {
  return (
    <div className="screen legal-screen">
      <div className="card legal-card">
        <button className="btn btn-ghost legal-back" onClick={onBack}>
          &larr; Back to Game
        </button>

        <h1 className="legal-title">Terms of Service</h1>
        <p className="legal-updated">Last updated: June 3, 2026</p>

        <section className="legal-section">
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using Trivia Battle ("the Service"), you agree to
            be bound by these Terms of Service. If you do not agree, please do
            not use the Service.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Description of Service</h2>
          <p>
            Trivia Battle is a free, browser-based multiplayer trivia quiz game.
            Players can create or join game rooms, answer trivia questions in
            real-time, and compete for the highest score. No account or sign-up
            is required.
          </p>
        </section>

        <section className="legal-section">
          <h2>3. User Conduct</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use offensive or inappropriate nicknames</li>
            <li>Attempt to exploit, hack, or disrupt the Service</li>
            <li>Use automated tools or bots to play the game</li>
            <li>Interfere with other players' gameplay experience</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>4. Intellectual Property</h2>
          <p>
            Trivia questions are sourced from the Open Trivia Database. The
            Trivia Battle application, its design, and code are the property of
            their respective owners. You may not copy, modify, or distribute the
            Service without permission.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Advertisements</h2>
          <p>
            The Service may display advertisements provided by Google AdSense or
            other advertising networks. By using the Service, you acknowledge
            that ads are part of the experience and agree not to use ad-blocking
            software that interferes with the Service's functionality.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Disclaimer of Warranties</h2>
          <p>
            The Service is provided "as is" without warranties of any kind. We
            do not guarantee that the Service will be uninterrupted, error-free,
            or available at all times. Game data is temporary and may be lost.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, we shall not be liable for
            any indirect, incidental, or consequential damages arising from your
            use of the Service.
          </p>
        </section>

        <section className="legal-section">
          <h2>8. Changes to Terms</h2>
          <p>
            We reserve the right to modify these Terms at any time. Continued
            use of the Service after changes constitutes acceptance of the
            updated Terms.
          </p>
        </section>

        <section className="legal-section">
          <h2>9. Contact</h2>
          <p>
            For questions about these Terms, contact us at:{' '}
            <a href="mailto:rajib@digineo.co.in">rajib@digineo.co.in</a>
          </p>
        </section>
      </div>
    </div>
  );
}
