import React, { useState, useMemo } from 'react';
import type { TradeFragmentWithStats } from '../../types/trades';
import CurrencyIcon from '../CurrencyIcon';
import { formatRelativeTime } from '../../utils/dateUtils';
import { getPNLColorIntensity, shouldApplyPNLGlow } from '../../utils/pnlUtils';

interface TradeCardProps {
  trade: TradeFragmentWithStats;
  isSelected: boolean;
  onSelect: () => void;
}

const TradeCard: React.FC<TradeCardProps> = ({ trade, isSelected, onSelect }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { fragment, total_pnl_eur, total_pnl_pct, current_price, orders } = trade;

  const pnlColor = useMemo(() => getPNLColorIntensity(total_pnl_pct), [total_pnl_pct]);
  const hasGlow = useMemo(() => shouldApplyPNLGlow(total_pnl_pct), [total_pnl_pct]);
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;

  return (
    <div className={`trade-card ${isSelected ? 'selected' : ''}`}>
      {/* Pending Orders Badge */}
      {pendingOrders > 0 && (
        <div className="pending-badge">
          <div className="badge-dot pulse"></div>
          <span>{pendingOrders}</span>
        </div>
      )}

      {/* Compact View */}
      <div className="trade-card-compact" onClick={onSelect}>
        <div className="trade-card-header">
          <span className="asset">
            <CurrencyIcon currency={fragment.asset} size={20} />
          </span>
          <span
            className={`pnl ${hasGlow ? 'high-pnl' : ''}`}
            style={{ color: pnlColor }}
          >
            {total_pnl_eur >= 0 ? '+' : ''}
            {total_pnl_eur.toFixed(2)}€ ({total_pnl_pct >= 0 ? '+' : ''}
            {total_pnl_pct.toFixed(1)}%)
          </span>
        </div>
        <div className="trade-card-info">
          <span>Entrada: {fragment.entry_price.toFixed(4)}€</span>
          <span>Atual: {current_price.toFixed(4)}€</span>
          <span className="entry-time" title={new Date(fragment.entry_timestamp).toLocaleString()}>
            {formatRelativeTime(fragment.entry_timestamp)}
          </span>
        </div>
        {pendingOrders > 0 && (
          <div className="trade-card-orders">
            {pendingOrders} ordem{pendingOrders > 1 ? 's' : ''} pendente
            {pendingOrders > 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Expandable Inline */}
      {isExpanded && (
        <div className="trade-card-expanded">
          <p>Capital: {fragment.capital_invested.toFixed(2)}€</p>
          <p>Quantidade: {fragment.quantity.toFixed(4)}</p>
          <p>Ordens: {orders.length}</p>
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
};

export default TradeCard;
