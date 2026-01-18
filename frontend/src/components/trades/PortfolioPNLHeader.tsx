import React, { useMemo } from 'react';
import type { TradeFragmentWithStats } from '../../types/trades';
import { aggregatePortfolioMetrics, getPNLColorIntensity } from '../../utils/pnlUtils';

interface PortfolioPNLHeaderProps {
  trades: TradeFragmentWithStats[];
}

const PortfolioPNLHeader: React.FC<PortfolioPNLHeaderProps> = ({ trades }) => {
  const metrics = useMemo(() => aggregatePortfolioMetrics(trades), [trades]);
  const totalPnlColor = useMemo(() => getPNLColorIntensity(metrics.total_pnl_pct), [metrics.total_pnl_pct]);

  return (
    <div className="portfolio-pnl-header">
      <div className="portfolio-pnl-grid">
        {/* Total PNL */}
        <div className="pnl-metric main">
          <div className="metric-label">TOTAL PNL</div>
          <div className="metric-value" style={{ color: totalPnlColor }}>
            {metrics.total_pnl_eur >= 0 ? '+' : ''}
            {metrics.total_pnl_eur.toFixed(2)}€
          </div>
          <div className="metric-subvalue" style={{ color: totalPnlColor }}>
            ({metrics.total_pnl_pct >= 0 ? '+' : ''}
            {metrics.total_pnl_pct.toFixed(1)}%)
          </div>
        </div>

        {/* Realized */}
        <div className="pnl-metric">
          <div className="metric-label">✅ REALIZADO</div>
          <div className="metric-value positive">
            {metrics.realized_pnl_eur >= 0 ? '+' : ''}
            {metrics.realized_pnl_eur.toFixed(2)}€
          </div>
          <div className="metric-hint">no bolso</div>
        </div>

        {/* Unrealized */}
        <div className="pnl-metric">
          <div className="metric-label">📊 NÃO REALIZADO</div>
          <div className="metric-value">
            {metrics.unrealized_pnl_eur >= 0 ? '+' : ''}
            {metrics.unrealized_pnl_eur.toFixed(2)}€
          </div>
          <div className="metric-hint">depende do preço</div>
        </div>

        {/* Investment Summary */}
        <div className="pnl-metric">
          <div className="metric-label">💰 INVESTIDO</div>
          <div className="metric-value">
            {metrics.total_invested.toFixed(2)}€
          </div>
          <div className="metric-hint">
            valor atual: {metrics.total_current_value.toFixed(2)}€
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioPNLHeader;
