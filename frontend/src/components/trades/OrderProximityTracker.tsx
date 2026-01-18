import React, { useMemo } from 'react';
import type { PartialOrder } from '../../types/trades';

interface OrderProximity {
  distance_eur: number;
  distance_pct: number;
  progress_pct: number;
  current_pnl_if_executed: number;
}

interface OrderProximityTrackerProps {
  order: PartialOrder;
  current_price: number;
  entry_price: number;
}

function calculateOrderProximity(
  order: PartialOrder,
  current_price: number,
  entry_price: number
): OrderProximity {
  const distance_eur = order.target_price - current_price;
  const distance_pct = (distance_eur / current_price) * 100;

  const total_move_needed = order.target_price - entry_price;
  const move_achieved = current_price - entry_price;
  const progress_pct = Math.max(0, Math.min(100, (move_achieved / total_move_needed) * 100));

  const current_pnl_if_executed = (current_price - entry_price) * order.quantity_to_sell;

  return { distance_eur, distance_pct, progress_pct, current_pnl_if_executed };
}

const OrderProximityTracker: React.FC<OrderProximityTrackerProps> = React.memo(({
  order,
  current_price,
  entry_price,
}) => {
  const proximity = useMemo(
    () => calculateOrderProximity(order, current_price, entry_price),
    [order, current_price, entry_price]
  );

  const getProgressState = (progress: number) => {
    if (progress >= 100) return 'complete';
    if (progress >= 95) return 'very-close';
    if (progress >= 80) return 'approaching';
    return 'safe';
  };

  const progressState = getProgressState(proximity.progress_pct);

  return (
    <div className={`order-proximity-tracker ${progressState}`}>
      {/* Progress Info */}
      <div className="proximity-info">
        <div className="proximity-label">
          Atual: <strong>{current_price.toFixed(4)}€</strong> → Alvo:{' '}
          <strong>{order.target_price.toFixed(4)}€</strong>
        </div>
        <div className="proximity-stats">
          <span className={proximity.distance_eur >= 0 ? 'positive' : 'negative'}>
            {proximity.distance_eur >= 0 ? '+' : ''}
            {proximity.distance_eur.toFixed(4)}€ falta ({proximity.distance_pct >= 0 ? '+' : ''}
            {proximity.distance_pct.toFixed(2)}%)
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="proximity-bar-container">
        <div
          className={`proximity-bar-fill ${progressState}`}
          style={{ width: `${Math.min(100, proximity.progress_pct)}%` }}
        >
          {proximity.progress_pct >= 100 && (
            <span className="checkmark">✓</span>
          )}
        </div>
        <div className="proximity-bar-label">
          {proximity.progress_pct.toFixed(1)}%
        </div>
      </div>

      {/* Current PNL Preview */}
      <div className="proximity-pnl">
        <span className="label">Se executar agora:</span>
        <span className={proximity.current_pnl_if_executed >= 0 ? 'positive' : 'negative'}>
          PNL = {proximity.current_pnl_if_executed >= 0 ? '+' : ''}
          {proximity.current_pnl_if_executed.toFixed(2)}€
        </span>
      </div>
    </div>
  );
});

OrderProximityTracker.displayName = 'OrderProximityTracker';

export default OrderProximityTracker;
