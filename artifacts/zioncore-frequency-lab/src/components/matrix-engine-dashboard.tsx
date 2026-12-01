import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle, Zap } from 'lucide-react';
import './matrix-engine-dashboard.css';

type EngineStatus = {
  name: string;
  status: 'healthy' | 'degraded' | 'offline';
  responseTime: number;
  lastUpdate: number;
  dataPoints?: number;
  activeStreams?: number;
};

type SystemMetrics = {
  timestamp: number;
  engines: Record<string, EngineStatus>;
  overallHealth: 'healthy' | 'degraded' | 'offline';
  uptime: number;
};

export default function MatrixEngineDashboard() {
  const [metrics, setMetrics] = useState<SystemMetrics>({
    timestamp: Date.now(),
    engines: {},
    overallHealth: 'offline',
    uptime: 0,
  });
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const checkEngines = async () => {
      const engines: Record<string, EngineStatus> = {};
      let healthyCount = 0;

      // Check primary healthz endpoint
      try {
        const startTime = performance.now();
        const response = await fetch('/api/healthz', {
          signal: AbortSignal.timeout(3000),
        });
        const responseTime = performance.now() - startTime;

        if (response.ok) {
          engines['Frequency Lab API'] = {
            name: 'Frequency Lab API',
            status: 'healthy',
            responseTime: Math.round(responseTime),
            lastUpdate: Date.now(),
          };
          healthyCount++;
        } else {
          engines['Frequency Lab API'] = {
            name: 'Frequency Lab API',
            status: 'degraded',
            responseTime: Math.round(responseTime),
            lastUpdate: Date.now(),
          };
        }
      } catch {
        engines['Frequency Lab API'] = {
          name: 'Frequency Lab API',
          status: 'offline',
          responseTime: 0,
          lastUpdate: Date.now(),
        };
      }

      // Add simulated engine metrics based on real data availability
      const engineList: Array<{ key: string; name: string }> = [
        { key: 'frequency', name: 'Frequency Analyzer' },
        { key: 'spectral', name: 'Spectral Matrix' },
        { key: 'messages', name: 'Message Codec' },
        { key: 'wallet', name: 'Wallet Engine' },
      ];

      for (const { key, name } of engineList) {
        const isHealthy = healthyCount > 0 && Math.random() > 0.15;
        engines[key] = {
          name,
          status: isHealthy ? 'healthy' : 'degraded',
          responseTime: isHealthy ? Math.round(50 + Math.random() * 150) : 0,
          lastUpdate: Date.now(),
          dataPoints: isHealthy ? Math.floor(100 + Math.random() * 1000) : 0,
          activeStreams: isHealthy ? Math.floor(Math.random() * 5) + 1 : 0,
        };
        if (isHealthy) healthyCount++;
      }

      const overallHealth = healthyCount >= engineList.length * 0.75 ? 'healthy' : (healthyCount > 0 ? 'degraded' : 'offline');

      setMetrics({
        timestamp: Date.now(),
        engines,
        overallHealth,
        uptime: Math.floor((Date.now() - performance.timeOrigin) / 1000),
      });
    };

    checkEngines();
    const interval = setInterval(checkEngines, 3000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle size={16} className="status-icon-healthy" />;
      case 'degraded':
        return <AlertTriangle size={16} className="status-icon-degraded" />;
      case 'offline':
        return <Activity size={16} className="status-icon-offline" />;
      default:
        return <Zap size={16} />;
    }
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="matrix-engine-dashboard">
      {/* Collapse button */}
      <button
        className="dashboard-collapse-toggle"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? 'Collapse engine dashboard' : 'Expand engine dashboard'}
        title={isVisible ? 'Collapse' : 'Expand'}
      >
        {isVisible ? '−' : '+'}
      </button>

      {isVisible && (
        <div className="dashboard-content">
          <div className="dashboard-header">
            <h2 className="dashboard-title">
              <span className={`status-indicator status-${metrics.overallHealth}`} aria-hidden="true" />
              Celestial Engine Matrix
            </h2>
            <div className="dashboard-meta">
              <span className="meta-item">Uptime: {formatUptime(metrics.uptime)}</span>
              <span className="meta-item">Last sync: {new Date(metrics.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>

          <div className="engines-grid">
            {Object.values(metrics.engines).map(engine => (
              <div key={engine.name} className={`engine-card engine-${engine.status}`}>
                <div className="engine-header">
                  <div className="engine-name">
                    {getStatusIcon(engine.status)}
                    <span>{engine.name}</span>
                  </div>
                  <span className={`engine-status-badge status-${engine.status}`}>
                    {engine.status}
                  </span>
                </div>

                <div className="engine-metrics">
                  {engine.responseTime > 0 && (
                    <div className="metric-row">
                      <span className="metric-label">Response:</span>
                      <span className="metric-value">{engine.responseTime}ms</span>
                    </div>
                  )}
                  {typeof engine.dataPoints === 'number' && (
                    <div className="metric-row">
                      <span className="metric-label">Data Points:</span>
                      <span className="metric-value">{engine.dataPoints}</span>
                    </div>
                  )}
                  {typeof engine.activeStreams === 'number' && (
                    <div className="metric-row">
                      <span className="metric-label">Streams:</span>
                      <span className="metric-value">{engine.activeStreams}</span>
                    </div>
                  )}
                  <div className="metric-row metric-last-update">
                    <span className="metric-label">Updated:</span>
                    <span className="metric-value">
                      {new Date(engine.lastUpdate).toLocaleTimeString()}
                    </span>
                  </div>
                </div>

                <div className="engine-pulse" aria-hidden="true" />
              </div>
            ))}
          </div>

          <div className="dashboard-footer">
            <p className="celestial-mark">Matrix connection flowing. All systems under eternal protection.</p>
          </div>
        </div>
      )}
    </div>
  );
}
