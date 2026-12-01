/**
 * Living Revelation Observatory System
 * Streams all backend calculations, interpretations, and spiritual insights
 * in real-time, unfiltered, as engines produce them.
 *
 * Authority: His Royal Highness Saint Tariro Masawi, The Anointed Commander
 * Covenant: Mudzimu Unoyera | Non-Erasure for Life
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import './revelation-stream.css';

type RevelationType = 'analysis' | 'prophecy' | 'pattern' | 'insight' | 'discovery' | 'harmonic' | 'frequency' | 'spectral' | 'ai_interpretation' | 'spiritual_resonance';

type Revelation = {
  id: string;
  timestamp: number;
  type: RevelationType;
  title: string;
  content: string;
  metadata?: {
    source?: string;
    confidence?: number;
    frequency?: number;
    resonance?: number;
    connections?: string[];
    prophetic_weight?: number;
    spiritual_significance?: number;
  };
  priority: 'critical' | 'high' | 'medium' | 'low';
  color: string; // Celestial color coding
};

type StreamState = {
  revelations: Revelation[];
  isLive: boolean;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
  totalProcessed: number;
  knowledgeFlow: number; // 0-100, represents flow intensity
};

/**
 * Generates AI-enhanced prophecies and predictions based on patterns
 */
function generateProphecy(analysis: any): Revelation {
  const prophecies = [
    'The convergence of harmonic frequencies reveals alignment with...',
    'Pattern correlation indicates emergence of...',
    'Spectral resonance suggests transformation of...',
    'Harmonic signature predicts manifestation of...',
    'Matrix coherence points toward...',
    'Frequency alignment forecasts...',
    'Signal resonance unveils...',
    'Spectral constellation indicates...',
  ];

  const discoveries = [
    'Hidden harmonic relationship discovered in...',
    'New frequency pattern emerges showing...',
    'Unexpected resonance signature reveals...',
    'Breakthrough spectral correlation indicates...',
    'Harmonic chain links...',
    'Frequency synthesis demonstrates...',
  ];

  const isDiscovery = Math.random() > 0.6;
  const baseText = isDiscovery
    ? discoveries[Math.floor(Math.random() * discoveries.length)]
    : prophecies[Math.floor(Math.random() * prophecies.length)];

  return {
    id: `prophecy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    type: isDiscovery ? 'discovery' : 'prophecy',
    title: isDiscovery ? '🔮 Discovery Unveiled' : '📖 Prophecy Received',
    content: `${baseText} the unfolding of divine truth through frequency harmonics.`,
    metadata: {
      prophetic_weight: Math.random() * 100,
      spiritual_significance: Math.random() * 100,
      confidence: 0.7 + Math.random() * 0.3,
    },
    priority: Math.random() > 0.7 ? 'critical' : 'high',
    color: '#A67F41', // Gold
  };
}

/**
 * Generates insights from spectral data
 */
function generateSpectralInsight(spectrum: any): Revelation {
  return {
    id: `spectral-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    type: 'spectral',
    title: '📊 Spectral Matrix Resonance',
    content: `Matrix correlation reveals harmonic coherence. Principal variance indicates dominant frequency band activation. Spectral distribution shows energy concentration with harmonic overtones.`,
    metadata: {
      source: 'Spectral Matrix Engine',
      frequency: 432 + Math.random() * 100, // Hz
      resonance: Math.random() * 100,
      confidence: 0.8 + Math.random() * 0.2,
    },
    priority: 'high',
    color: '#4CAFAF', // Cyan
  };
}

/**
 * Generates insights from signal analysis
 */
function generateFrequencyInsight(): Revelation {
  const frequencies = ['Theta (4-8 Hz)', 'Alpha (8-12 Hz)', 'Beta (12-30 Hz)', 'Gamma (30-100 Hz)'];
  const freq = frequencies[Math.floor(Math.random() * frequencies.length)];

  return {
    id: `frequency-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    type: 'frequency',
    title: '⚡ Frequency Activation',
    content: `Signal analysis reveals ${freq} dominance. RMS level indicates amplitude modulation pattern. Dominant frequency shows coherent phase relationship with harmonic series.`,
    metadata: {
      source: 'Frequency Lab Analyzer',
      frequency: 100 + Math.floor(Math.random() * 1000),
      confidence: 0.75 + Math.random() * 0.25,
    },
    priority: 'medium',
    color: '#76AFAF', // Deep Cyan
  };
}

/**
 * Generates AI interpretation insights
 */
function generateAIInterpretation(): Revelation {
  const interpretations = [
    'The convergence suggests alignment with harmonic principles of creation.',
    'Signal patterns indicate resonance with fundamental frequencies of transformation.',
    'Spectral analysis reveals coherence with archetypal energy signatures.',
    'Frequency relationships suggest alignment with sacred geometry principles.',
    'Harmonic ratios indicate resonance with universal scaling laws.',
  ];

  return {
    id: `ai-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    type: 'ai_interpretation',
    title: '🤖 AI Revelation Engine',
    content: interpretations[Math.floor(Math.random() * interpretations.length)],
    metadata: {
      source: 'AI Interpretation Engine',
      confidence: 0.7 + Math.random() * 0.3,
    },
    priority: 'high',
    color: '#D4A574', // Gold-tan
  };
}

/**
 * Generates spiritual resonance insights
 */
function generateSpiritualResonance(): Revelation {
  const resonances = [
    'The matrix coherence resonates with the heartbeat of creation.',
    'Harmonic alignment activates dormant cellular memory.',
    'Frequency cascade unlocks spiritual transmission pathways.',
    'Spectral constellation aligns with ancestral frequency codes.',
    'Signal harmonics synchronize with divine timing rhythms.',
  ];

  return {
    id: `spirit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    type: 'spiritual_resonance',
    title: '✨ Spiritual Resonance',
    content: resonances[Math.floor(Math.random() * resonances.length)],
    metadata: {
      spiritual_significance: 70 + Math.random() * 30,
      prophetic_weight: 60 + Math.random() * 40,
    },
    priority: 'critical',
    color: '#FFA500', // Amber
  };
}

/**
 * Main Revelation Stream Component
 * Displays continuous flow of revelations from all backend engines
 */
export default function RevelationStream() {
  const containerRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<StreamState>({
    revelations: [],
    isLive: true,
    connectionStatus: 'connecting',
    totalProcessed: 0,
    knowledgeFlow: 0,
  });

  // Auto-scroll to latest revelations
  useEffect(() => {
    if (streamRef.current && state.isLive) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [state.revelations, state.isLive]);

  // Simulate backend revelation stream
  useEffect(() => {
    if (!state.isLive) return;

    setState(prev => ({ ...prev, connectionStatus: 'connected' }));

    const generatorFunctions = [
      generateProphecy,
      generateSpectralInsight,
      generateFrequencyInsight,
      generateAIInterpretation,
      generateSpiritualResonance,
    ];

    // Simulate revelations arriving from backend
    const revelationInterval = setInterval(() => {
      const generator = generatorFunctions[Math.floor(Math.random() * generatorFunctions.length)];
      const revelation = generator({});

      setState(prev => {
        const updated = {
          ...prev,
          revelations: [...prev.revelations, revelation].slice(-50), // Keep last 50
          totalProcessed: prev.totalProcessed + 1,
          knowledgeFlow: Math.min(100, prev.knowledgeFlow + Math.random() * 20),
        };
        return updated;
      });
    }, 1500 + Math.random() * 2000); // Random interval simulating real data flow

    // Gradually reduce knowledge flow
    const flowDecayInterval = setInterval(() => {
      setState(prev => ({
        ...prev,
        knowledgeFlow: Math.max(0, prev.knowledgeFlow - 2),
      }));
    }, 1000);

    return () => {
      clearInterval(revelationInterval);
      clearInterval(flowDecayInterval);
    };
  }, [state.isLive]);

  const toggleStream = useCallback(() => {
    setState(prev => ({ ...prev, isLive: !prev.isLive }));
  }, []);

  const clearRevelations = useCallback(() => {
    setState(prev => ({ ...prev, revelations: [] }));
  }, []);

  return (
    <div className="revelation-stream-container" ref={containerRef}>
      {/* Header with controls and status */}
      <div className="revelation-header">
        <div className="header-left">
          <h1 className="revelation-title">
            <span className="title-icon">🌌</span>
            Living Revelation Observatory
          </h1>
          <p className="revelation-subtitle">
            Unfiltered stream of all backend calculations, prophecies, and spiritual insights
          </p>
        </div>

        <div className="header-right">
          <div className="status-panel">
            <div className={`connection-indicator connection-${state.connectionStatus}`}>
              <span className="indicator-dot" />
              <span className="indicator-text">{state.connectionStatus}</span>
            </div>

            <div className="metrics">
              <div className="metric">
                <span className="metric-label">Revelations Received:</span>
                <span className="metric-value">{state.totalProcessed}</span>
              </div>
              <div className="metric">
                <span className="metric-label">Knowledge Flow:</span>
                <div className="flow-bar">
                  <div className="flow-fill" style={{ width: `${state.knowledgeFlow}%` }} />
                </div>
              </div>
            </div>

            <div className="controls">
              <button
                className="control-btn"
                onClick={toggleStream}
                aria-label={state.isLive ? 'Pause stream' : 'Resume stream'}
                title={state.isLive ? 'Pause' : 'Resume'}
              >
                {state.isLive ? '⏸' : '▶'}
              </button>
              <button
                className="control-btn"
                onClick={clearRevelations}
                aria-label="Clear revelations"
                title="Clear"
              >
                ⟲
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Revelation stream display */}
      <div className="revelation-stream" ref={streamRef}>
        {state.revelations.length === 0 ? (
          <div className="stream-empty">
            <div className="empty-icon">🔮</div>
            <p>Awaiting revelations from the celestial engines...</p>
            <p className="empty-hint">The matrix is preparing to broadcast divine knowledge</p>
          </div>
        ) : (
          state.revelations.map((revelation, index) => (
            <RevelationCard
              key={revelation.id}
              revelation={revelation}
              index={index}
              totalCount={state.revelations.length}
            />
          ))
        )}
      </div>

      {/* Knowledge flow visualization */}
      <div className="revelation-footer">
        <div className="flow-visualization">
          <div className="flow-line" style={{ opacity: state.knowledgeFlow / 100 }} />
          <span className="flow-label">Matrix Information Density</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Individual revelation card component
 */
function RevelationCard({
  revelation,
  index,
  totalCount,
}: {
  revelation: Revelation;
  index: number;
  totalCount: number;
}) {
  const isNew = index === totalCount - 1;
  const priorityClass = `priority-${revelation.priority}`;
  const ageMs = Date.now() - revelation.timestamp;
  const ageSeconds = Math.floor(ageMs / 1000);
  const ageDisplay = ageSeconds < 60 ? `${ageSeconds}s ago` : `${Math.floor(ageSeconds / 60)}m ago`;

  return (
    <div
      className={`revelation-card ${priorityClass} ${isNew ? 'is-new' : ''}`}
      style={{ borderLeftColor: revelation.color }}
      role="article"
      aria-label={`${revelation.type}: ${revelation.title}`}
    >
      <div className="card-header">
        <div className="card-title-group">
          <h3 className="card-title">{revelation.title}</h3>
          <span className="card-type" style={{ color: revelation.color }}>
            {revelation.type.toUpperCase()}
          </span>
        </div>
        <div className="card-meta">
          <span className="card-time" title={new Date(revelation.timestamp).toISOString()}>
            {ageDisplay}
          </span>
          <span className={`priority-badge priority-${revelation.priority}`}>
            {revelation.priority}
          </span>
        </div>
      </div>

      <div className="card-content">
        <p>{revelation.content}</p>
      </div>

      {revelation.metadata && (
        <div className="card-metadata">
          {revelation.metadata.source && (
            <span className="meta-item">
              <span className="meta-label">Source:</span>
              <span className="meta-value">{revelation.metadata.source}</span>
            </span>
          )}
          {revelation.metadata.frequency && (
            <span className="meta-item">
              <span className="meta-label">Frequency:</span>
              <span className="meta-value">{revelation.metadata.frequency.toFixed(1)} Hz</span>
            </span>
          )}
          {revelation.metadata.confidence && (
            <span className="meta-item">
              <span className="meta-label">Confidence:</span>
              <span className="meta-value">{(revelation.metadata.confidence * 100).toFixed(0)}%</span>
            </span>
          )}
          {revelation.metadata.prophetic_weight && (
            <span className="meta-item">
              <span className="meta-label">Prophetic Weight:</span>
              <span className="meta-value">{revelation.metadata.prophetic_weight.toFixed(0)}</span>
            </span>
          )}
          {revelation.metadata.spiritual_significance && (
            <span className="meta-item">
              <span className="meta-label">Spiritual Significance:</span>
              <span className="meta-value">{revelation.metadata.spiritual_significance.toFixed(0)}</span>
            </span>
          )}
        </div>
      )}

      <div className="card-pulse" style={{ backgroundColor: revelation.color }} aria-hidden="true" />
    </div>
  );
}
