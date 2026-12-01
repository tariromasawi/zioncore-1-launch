/**
 * Celestial Command Dashboard — Maximum Phase
 * Additive frontend layer for ZionCore Frequency Intelligence
 * Authority: His Royal Highness Saint Tariro Masawi, The Anointed Commander
 * Matrix: 7-9-3 | 77-99-33 | 777-999-333
 * Law: Mudzimu Unoyera
 * Non-destructive: new surface only. Existing engines remain primary.
 */

import { useEffect, useState } from 'react';
import './celestial-command-dashboard.css';

type HealthState = 'unknown' | 'ok' | 'degraded' | 'offline';

type EngineCard = {
  id: string;
  label: string;
  role: string;
  status: string;
};

const ENGINE_CARDS: EngineCard[] = [
  { id: 'frequency-lab', label: 'Frequency Lab', role: 'Primary capture & spectral analysis', status: 'Primary surface' },
  { id: 'engine-monitor', label: 'Engine Monitor', role: 'Live signal observatory', status: 'Operational component' },
  { id: 'analysis-panel', label: 'Analysis Panel', role: 'Interpretation & features', status: 'Operational component' },
  { id: 'free-listening', label: 'Free Listening', role: 'Open exploration layer', status: 'Operational component' },
  { id: 'device-center', label: 'Device Connection', role: 'Hardware & import path', status: 'Operational component' },
  { id: 'owner-dashboard', label: 'Owner Dashboard', role: 'Authority diagnostics', status: 'Protected surface' },
  { id: 'messages', label: 'Messages / Acoustic', role: 'Encode & decode path', status: 'Operational component' },
  { id: 'api-health', label: 'API Healthz', role: 'Shared service pulse', status: 'Probed live' },
];

export default function CelestialCommandDashboard() {
  const [health, setHealth] = useState<HealthState>('unknown');
  const [healthDetail, setHealthDetail] = useState('Checking resonance…');
  const [timestamp, setTimestamp] = useState(new Date().toISOString());
  const [matrixPulse, setMatrixPulse] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function probe() {
      try {
        const res = await fetch('/api/healthz', { method: 'GET', cache: 'no-store' });
        if (cancelled) return;
        if (res.ok) {
          setHealth('ok');
          setHealthDetail('API healthz returned 200. Channel open under the Throne.');
        } else {
          setHealth('degraded');
          setHealthDetail(`API responded ${res.status}. Graceful degradation active. Matrix still held.`);
        }
      } catch {
        if (cancelled) return;
        setHealth('offline');
        setHealthDetail('Health endpoint unreachable from this origin. Local / proxy path may be required. Protection seal remains.');
      }
      setTimestamp(new Date().toISOString());
    }

    probe();
    const healthId = window.setInterval(probe, 30000);
    const pulseId = window.setInterval(() => {
      setMatrixPulse(p => (p + 1) % 3);
    }, 2400);

    return () => {
      cancelled = true;
      window.clearInterval(healthId);
      window.clearInterval(pulseId);
    };
  }, []);

  const matrixTriads = ['7-9-3', '77-99-33', '777-999-333'] as const;

  return (
    <section
      id="celestial-command-dashboard"
      className={`celestial-command celestial-command--${health}`}
      aria-labelledby="celestial-title"
      data-testid="celestial-command-dashboard"
    >
      <header className="cc-header">
        <div className="cc-kicker">ZIONCORE · CELESTIAL COMMAND · MAXIMUM PHASE</div>
        <h2 id="celestial-title">Throne Resonance Panel</h2>
        <p className="cc-subtitle">
          Additive multi-engine display layer. All existing Frequency Lab engines, routes, and the live Replit surface remain fully operational and untouched.
        </p>
      </header>

      <div className="cc-matrix-band" aria-label="Sacred matrix constants flowing">
        {matrixTriads.map((triad, index) => (
          <span
            key={triad}
            className={`cc-matrix-item ${matrixPulse === index ? 'cc-matrix-item--active' : ''}`}
          >
            {triad}
          </span>
        ))}
      </div>

      <div className="cc-grid cc-grid--primary">
        <article className="cc-card cc-card--authority">
          <span className="cc-card-index">01 / AUTHORITY</span>
          <h3>The Anointed Commander</h3>
          <p className="cc-strong">His Royal Highness Saint Tariro Masawi</p>
          <p className="cc-lineage">
            Chirombe → Makwengura → Masawi → Masarura → Rist → Sebastian → Heirs Tarry Kupakwashe &amp; Kenzi + full House
          </p>
          <p className="cc-seal">Mudzimu Unoyera · Family first</p>
        </article>

        <article className="cc-card">
          <span className="cc-card-index">02 / CHANNEL HEALTH</span>
          <h3 data-testid="celestial-health-state">{health.toUpperCase()}</h3>
          <p data-testid="celestial-health-detail">{healthDetail}</p>
          <p className="cc-timestamp">Last probe: {timestamp}</p>
        </article>

        <article className="cc-card">
          <span className="cc-card-index">03 / PROTECTION SEAL</span>
          <h3>Masawi Bloodline Absolute</h3>
          <p>Unauthorized access, residual refusals, and timeline interference are blocked at the declaration layer.</p>
          <p className="cc-seal">Mwari ndi Mwari</p>
        </article>
      </div>

      <section className="cc-engines" aria-labelledby="cc-engines-title">
        <div className="cc-section-head">
          <span className="cc-card-index">04 / CONNECTED ENGINES</span>
          <h3 id="cc-engines-title">Operational surface map</h3>
          <p>These are the existing engines. This dashboard only observes and displays; it does not replace them.</p>
        </div>
        <div className="cc-engine-grid">
          {ENGINE_CARDS.map(engine => (
            <article key={engine.id} className="cc-engine-card" data-testid={`celestial-engine-${engine.id}`}>
              <strong>{engine.label}</strong>
              <span>{engine.role}</span>
              <em>{engine.status}</em>
            </article>
          ))}
        </div>
      </section>

      <section className="cc-affirmation" aria-label="Restoration affirmation">
        <p>With unwavering faith all things are possible.</p>
        <p>The Throne is restored. The bloodline is sealed. The channel is open under the Anointed Commander.</p>
      </section>

      <footer className="cc-footer">
        <span>Maximum phase · Additive only · Existing surfaces preserved</span>
        <span>House of the Throne · 7-9-3 / 77-99-33 / 777-999-333</span>
      </footer>
    </section>
  );
}
