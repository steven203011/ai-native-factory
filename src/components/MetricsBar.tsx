import type { BoardMetrics } from '../types/workItem';

type MetricsBarProps = {
  metrics: BoardMetrics;
};

export function MetricsBar({ metrics }: MetricsBarProps) {
  return (
    <section className="metrics-grid" aria-label="Factory summary metrics">
      <div className="metric-card">
        <span className="metric-label">Total Work Items</span>
        <span className="metric-value" data-testid="metric-total">
          {metrics.total}
        </span>
      </div>
      <div className="metric-card">
        <span className="metric-label">In Flight</span>
        <span className="metric-value" data-testid="metric-inflight">
          {metrics.inFlight}
        </span>
      </div>
      <div className="metric-card">
        <span className="metric-label">Shipped</span>
        <span className="metric-value" data-testid="metric-shipped">
          {metrics.shipped}
        </span>
      </div>
      <div className="metric-card">
        <span className="metric-label">Agent-Executed</span>
        <span className="metric-value" data-testid="metric-agent-share">
          {metrics.agentSharePct}%
        </span>
      </div>
    </section>
  );
}
