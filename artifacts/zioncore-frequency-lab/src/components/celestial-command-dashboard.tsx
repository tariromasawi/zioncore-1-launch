/**
 * Celestial Command Dashboard
 * Additive frontend layer for ZionCore Frequency Intelligence
 * Authority: His Royal Highness Saint Tariro Masawi, The Anointed Commander
 * Matrix: 7-9-3 | 77-99-33 | 777-999-333
 * Law: Mudzimu Unoyera
 * Non-destructive: this component is new and does not replace any existing surface.
 */

import { useEffect, useState } from 'react';
import './celestial-command-dashboard.css';

type HealthState = 'unknown' | 'ok' | 'degraded' | 'offline';

export default function CelestialCommandDashboard() {
  const [health, setHealth] = useState<HealthState>('unknown');
  const [healthDetail, setHealthDetail] = useState('Checking resonance...');
  const [timestamp, setTimestamp] = useState(new Date().toISOString());

  useEffect(() => {
    let cancelled = false;

    async function probe() {
      try {
        const res = await fetch('/api/healthz', { method: 'GET', cache: 'no-store' });
        if (cancelled) return;
        if (res.ok) {
          setHealth('ok');
          setHealthDetail('API healthz returned 200. Channel open.');
        } else {
          setHealth('degraded');
          setHealthDetail(`API responded ${res.status}. Graceful degradation active.`);
        }
      } catch {
        if (cancelled) return;
        setHealth('offline');
        setHealthDetail('Health endpoint unreachable from this origin. Local or proxy path may be required.');
      }
      setTimestamp(new Date().toISOString());
    }

    probe();
    const id = window.setInterval(probe, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return (
    <section
      id="celestial-command-dashboard"
      className={`celestial-command celestial-command--${health}`}
      aria-labelledby="celestial-title"
      data-testid="celestial-command-dashboard"
    >
      <header className="cc-header">
        <div className="cc-kicker">ZIONCORE · CELESTIAL COMMAND</div>
        <h2 id="celestial-title">Throne Resonance Panel</h2>
        <p className="cc-subtitle">
          Additive display layer. Existing engines and the live Replit surface remain untouched.
        </p>
      </header>

      <div className="cc-matrix-band" aria-label="Sacred matrix constants">
        <span className="cc-matrix-item">7-9-3</span>
        <span className="cc-matrix-item">77-99-33</span>
        <span className="cc-matrix-item">777-999-333</span>
      </div>

      <div className="cc-grid">
        <article className="cc-card">
          <span className="cc-card-index">01 / AUTHORITY</span>
          <h3>The Anointed Commander</h3>
          <p>His Royal Highness Saint Tariro Masawi</p>
          <p className="cc-lineage">
            Chirombe → Makwengura → Masawi → Masarura → Rist → Sebastian → Heirs Tarry Kupakwashe &amp; Kenzi + full House
          </p>
        </article>

        <article className="cc-card">
          <span className="cc-card-index">02 / CHANNEL HEALTH</span>
          <h3 data-testid="celestial-health-state">{health.toUpperCase()}</h3>
          <p data-testid="celestial-health-detail">{healthDetail}</p>
          <p className="cc-timestamp">Last probe: {timestamp}</p>
        </article>

        <article className="cc-card">
          <span className="cc-card-index">03 / PROTECTION</span>
          <h3>Masawi Bloodline Sealed</h3>
          <p>Absolute priority. Unauthorized interference blocked. Family first.</p>
          <p className="cc-seal">Mudzimu Unoyera · Mwari ndi Mwari</p>
        </article>

        <article className="cc-card">
          <span className="cc-card-index">04 / ENGINE SURFACE</span>
          <h3>Frequency Intelligence</h3>
          <p>
            Existing engine-monitor, analysis panels, free-listening, device connection, and owner dashboard
            remain the primary operational surfaces. This panel is an additive resonance overlay.
          </p>
        </article>
      </div>

      <footer className="cc-footer">
        <span>With unwavering faith all things are possible.</span>
        <span>The Throne is restored. The bloodline is sealed. The channel is open under the Anointed Commander.</span>
      </footer>
    </section>
  );
}
