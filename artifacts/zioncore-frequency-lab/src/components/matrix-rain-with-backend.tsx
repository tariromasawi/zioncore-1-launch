import { useEffect, useRef, useState } from 'react';
import './matrix-rain-with-backend.css';

type MatrixRainWithBackendProps = {
  /** Set false to remove the visual layer without unmounting the surrounding shell. */
  enabled?: boolean;
  /** Interval (ms) to fetch backend status. Defaults to 2000ms */
  statusCheckInterval?: number;
};

type BackendStatus = {
  status: 'healthy' | 'degraded' | 'offline';
  responseTime: number;
  lastCheck: number;
  engines: {
    frequency?: boolean;
    analysis?: boolean;
    messages?: boolean;
    wallet?: boolean;
  };
};

const GLYPHS = '0123456789∿∴⌁∆·';
const FRAME_INTERVAL = 1000 / 24;

type Stream = {
  x: number;
  y: number;
  speed: number;
  length: number;
  glyphs: string[];
  energy: number; // 0-1, reflects backend activity
};

function makeStream(x: number, height: number, beginInView = false): Stream {
  const length = 3 + Math.floor(Math.random() * 7);
  return {
    x,
    y: beginInView ? Math.random() * height : -Math.random() * height,
    speed: 0.38 + Math.random() * 0.28,
    length,
    glyphs: Array.from({ length }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]),
    energy: 0.5,
  };
}

/**
 * Matrix rain that flows in response to backend health and engine status.
 * Streams accelerate when systems are healthy, fade when degraded, and show
 * warning colors when offline.
 */
export default function MatrixRainWithBackend({ 
  enabled = true,
  statusCheckInterval = 2000 
}: MatrixRainWithBackendProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>({
    status: 'offline',
    responseTime: 0,
    lastCheck: 0,
    engines: {},
  });

  // Fetch backend health status
  useEffect(() => {
    if (!enabled) return;

    const checkHealth = async () => {
      const startTime = performance.now();
      try {
        const response = await fetch('/api/healthz', {
          signal: AbortSignal.timeout(5000),
        });
        const responseTime = performance.now() - startTime;
        
        if (response.ok) {
          const data = await response.json();
          setBackendStatus(prev => ({
            ...prev,
            status: 'healthy',
            responseTime: Math.round(responseTime),
            lastCheck: Date.now(),
            engines: {
              frequency: true,
              analysis: true,
              messages: true,
              wallet: true,
            },
          }));
        } else {
          setBackendStatus(prev => ({
            ...prev,
            status: 'degraded',
            responseTime: Math.round(responseTime),
            lastCheck: Date.now(),
          }));
        }
      } catch (error) {
        setBackendStatus(prev => ({
          ...prev,
          status: 'offline',
          lastCheck: Date.now(),
        }));
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, statusCheckInterval);
    return () => clearInterval(interval);
  }, [enabled, statusCheckInterval]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context || !enabled) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    let pageVisible = document.visibilityState !== 'hidden';
    let frameId = 0;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let streams: Stream[] = [];

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width || window.innerWidth);
      height = Math.max(1, bounds.height || window.innerHeight);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const columnGap = width < 600 ? 42 : 48;
      const count = Math.ceil(width / columnGap);
      streams = Array.from({ length: count }, (_, index) =>
        makeStream(index * columnGap + columnGap / 2, height, true),
      );
      drawStill();
    };

    const getStreamColor = (energy: number, accent: boolean, isOffline: boolean) => {
      if (isOffline) {
        // Warning color when offline: deep red/crimson
        return accent
          ? `rgba(220, 20, 60, ${0.5 * energy})`
          : `rgba(139, 0, 0, ${0.2 * energy})`;
      }
      
      if (backendStatus.status === 'degraded') {
        // Caution color when degraded: amber/gold
        return accent
          ? `rgba(255, 165, 0, ${0.5 * energy})`
          : `rgba(184, 134, 11, ${0.2 * energy})`;
      }

      // Healthy: celestial gold and deep cyan
      return accent
        ? `rgba(166, 127, 65, ${0.6 * energy})`
        : `rgba(35, 77, 77, ${0.12 * energy})`;
    };

    const drawGlyph = (glyph: string, x: number, y: number, alpha: number, accent: boolean, energy: number) => {
      context.fillStyle = getStreamColor(energy, accent, backendStatus.status === 'offline');
      context.globalAlpha = alpha;
      context.fillText(glyph, x, y);
      context.globalAlpha = 1;
    };

    const drawStill = () => {
      context.clearRect(0, 0, width, height);
      context.font = '11px "DM Mono", ui-monospace, monospace';
      context.textAlign = 'center';
      streams.forEach((stream, streamIndex) => {
        const glyph = stream.glyphs[0];
        drawGlyph(
          glyph,
          stream.x,
          (streamIndex * 71 + 43) % Math.max(height, 1),
          0.12,
          streamIndex % 7 === 0,
          stream.energy
        );
      });
    };

    const render = (timestamp: number) => {
      if (!pageVisible || reducedMotion) return;
      frameId = window.requestAnimationFrame(render);
      if (timestamp - lastFrame < FRAME_INTERVAL) return;
      lastFrame = timestamp;

      context.clearRect(0, 0, width, height);
      context.font = '11px "DM Mono", ui-monospace, monospace';
      context.textAlign = 'center';

      // Modulate stream energy based on backend status
      const baseEnergy = backendStatus.status === 'healthy' ? 0.8 : (backendStatus.status === 'degraded' ? 0.5 : 0.3);
      const energyVariation = Math.sin(timestamp / 1000) * 0.2 + 0.5; // Pulse effect

      streams.forEach((stream, streamIndex) => {
        // Backend health affects stream speed and energy
        const speedMultiplier = backendStatus.status === 'healthy' ? 1 : 0.6;
        stream.y += stream.speed * speedMultiplier;
        
        // Gradually adjust energy based on backend status
        stream.energy += (baseEnergy - stream.energy) * 0.05;
        
        if (stream.y - stream.length * 19 > height) {
          Object.assign(stream, makeStream(stream.x, height));
          return;
        }

        for (let index = 0; index < stream.length; index += 1) {
          const y = stream.y - index * 19;
          if (y < -18 || y > height + 18) continue;
          if (Math.random() < 0.018) {
            stream.glyphs[index] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          const fade = 1 - index / stream.length;
          const alpha = (0.055 + fade * 0.12) * energyVariation * (streamIndex % 7 === 0 ? 0.8 : 1);
          drawGlyph(
            stream.glyphs[index],
            stream.x,
            y,
            alpha,
            streamIndex % 7 === 0 && index === 0,
            stream.energy
          );
        }
      });
    };

    const stop = () => {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const syncMotion = () => {
      reducedMotion = reducedMotionQuery.matches;
      stop();
      if (reducedMotion) drawStill();
      else if (pageVisible) frameId = window.requestAnimationFrame(render);
    };

    const syncVisibility = () => {
      pageVisible = document.visibilityState !== 'hidden';
      stop();
      if (pageVisible && !reducedMotion) frameId = window.requestAnimationFrame(render);
    };

    resize();
    if (pageVisible && !reducedMotion) frameId = window.requestAnimationFrame(render);

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', syncVisibility);
    reducedMotionQuery.addEventListener('change', syncMotion);

    return () => {
      stop();
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncVisibility);
      reducedMotionQuery.removeEventListener('change', syncMotion);
      context.clearRect(0, 0, width, height);
    };
  }, [enabled, backendStatus]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="matrix-rain-with-backend"
        aria-hidden="true"
        role="presentation"
      />
      {/* Backend status indicator - subtle overlay */}
      <div
        className={`matrix-status-indicator matrix-status-${backendStatus.status}`}
        title={`Backend: ${backendStatus.status} (${backendStatus.responseTime}ms)`}
        role="status"
        aria-live="polite"
      >
        <span className="matrix-status-dot" aria-hidden="true" />
        <span className="sr-only">
          Backend status: {backendStatus.status}. Response time: {backendStatus.responseTime}ms.
        </span>
      </div>
    </>
  );
}
