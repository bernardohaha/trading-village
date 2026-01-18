import React, { useState, useMemo } from 'react';
import type { AssetAggregation } from '../../utils/pnlUtils';
import CurrencyIcon from '../CurrencyIcon';
import TradeCard from './TradeCard';
import { getPNLColorIntensity, shouldApplyPNLGlow } from '../../utils/pnlUtils';

interface AssetAggregationCardProps {
  aggregation: AssetAggregation;
  selectedId: number | null;
  onSelectTrade: (id: number) => void;
}

const AssetAggregationCard: React.FC<AssetAggregationCardProps> = React.memo(({
  aggregation,
  selectedId,
  onSelectTrade,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const pnlColor = useMemo(
    () => getPNLColorIntensity(aggregation.total_pnl_pct),
    [aggregation.total_pnl_pct]
  );
  const hasGlow = useMemo(
    () => shouldApplyPNLGlow(aggregation.total_pnl_pct),
    [aggregation.total_pnl_pct]
  );

  return (
    <div className="asset-aggregation-card">
      {/* Pending Orders Badge */}
      {aggregation.pending_orders_count > 0 && (
        <div className="pending-badge">
          <div className="badge-dot pulse"></div>
          <span>{aggregation.pending_orders_count}</span>
        </div>
      )}

      {/* Compact View */}
      <div
        className="asset-card-compact"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="asset-card-header">
          <div className="asset-info">
            <CurrencyIcon currency={aggregation.asset} size={24} />
            <span className="asset-name">{aggregation.asset}</span>
            <span className="fragment-count">
              {aggregation.fragment_count} fragment{aggregation.fragment_count > 1 ? 's' : ''}
            </span>
          </div>
          <span
            className={`pnl ${hasGlow ? 'high-pnl' : ''}`}
            style={{ color: pnlColor }}
          >
            {aggregation.total_pnl_eur >= 0 ? '+' : ''}
            {aggregation.total_pnl_eur.toFixed(2)}€ ({aggregation.total_pnl_pct >= 0 ? '+' : ''}
            {aggregation.total_pnl_pct.toFixed(1)}%)
          </span>
        </div>

        <div className="asset-card-info">
          <span>
            Investido: {aggregation.total_invested.toFixed(2)}€
          </span>
          <span>
            Entrada média: {aggregation.avg_entry_price.toFixed(4)}€
          </span>
          <span>
            Atual: {aggregation.current_price.toFixed(4)}€
          </span>
        </div>

        {aggregation.pending_orders_count > 0 && (
          <div className="asset-card-orders">
            {aggregation.pending_orders_count} ordem{aggregation.pending_orders_count > 1 ? 's' : ''} pendente
            {aggregation.pending_orders_count > 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Expanded: Individual Fragments */}
      {isExpanded && (
        <div className="asset-fragments-expanded">
          <div className="fragments-header">
            Fragmentos ({aggregation.fragment_count})
          </div>
          <div className="fragments-list">
            {aggregation.fragments.map((trade) => (
              <TradeCard
                key={trade.fragment.id}
                trade={trade}
                isSelected={selectedId === trade.fragment.id}
                onSelect={() => onSelectTrade(trade.fragment.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Expand Toggle */}
      <button
        className="expand-toggle"
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
      >
        {isExpanded ? '▲' : '▼'}
      </button>
    </div>
  );
});

AssetAggregationCard.displayName = 'AssetAggregationCard';

export default AssetAggregationCard;
