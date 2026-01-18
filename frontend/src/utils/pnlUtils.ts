/**
 * PNL (Profit & Loss) utilities for Trading Village
 */

import type { TradeFragmentWithStats } from '../types/trades';

/**
 * Returns color based on PNL percentage with intensity gradient
 * @param pnl_pct PNL percentage
 * @returns Hex color code
 */
export function getPNLColorIntensity(pnl_pct: number): string {
  // Negative (red gradient)
  if (pnl_pct < -20) return '#dc2626'; // Vivid red
  if (pnl_pct < -10) return '#ef4444';
  if (pnl_pct < -5) return '#f87171';
  if (pnl_pct < 0) return '#fca5a5';   // Pale red

  // Positive (green gradient)
  if (pnl_pct < 2) return '#86efac';   // Pale green
  if (pnl_pct < 5) return '#4ade80';
  if (pnl_pct < 10) return '#22c55e';
  if (pnl_pct < 20) return '#16a34a';
  return '#15803d';                    // Vivid green (20%+)
}

/**
 * Checks if PNL is high enough to warrant text shadow glow effect
 * @param pnl_pct PNL percentage
 * @returns True if PNL > 20% or < -20%
 */
export function shouldApplyPNLGlow(pnl_pct: number): boolean {
  return Math.abs(pnl_pct) >= 20;
}

/**
 * Aggregates portfolio metrics from all trade fragments
 * @param trades Array of trade fragments with stats
 * @returns Portfolio-level PNL metrics
 */
export interface PortfolioMetrics {
  total_pnl_eur: number;
  total_pnl_pct: number;
  realized_pnl_eur: number;
  unrealized_pnl_eur: number;
  total_invested: number;
  total_current_value: number;
}

export function aggregatePortfolioMetrics(trades: TradeFragmentWithStats[]): PortfolioMetrics {
  if (trades.length === 0) {
    return {
      total_pnl_eur: 0,
      total_pnl_pct: 0,
      realized_pnl_eur: 0,
      unrealized_pnl_eur: 0,
      total_invested: 0,
      total_current_value: 0
    };
  }

  const total_invested = trades.reduce((sum, t) => sum + t.fragment.capital_invested, 0);
  const total_pnl_eur = trades.reduce((sum, t) => sum + t.total_pnl_eur, 0);
  const realized_pnl_eur = trades.reduce((sum, t) => sum + t.executed_pnl_eur, 0);
  const unrealized_pnl_eur = trades.reduce((sum, t) => sum + t.unrealized_pnl_eur, 0);
  const total_current_value = trades.reduce((sum, t) => sum + t.current_value, 0);

  return {
    total_pnl_eur,
    total_pnl_pct: total_invested > 0 ? (total_pnl_eur / total_invested) * 100 : 0,
    realized_pnl_eur,
    unrealized_pnl_eur,
    total_invested,
    total_current_value
  };
}

/**
 * Asset aggregation data structure
 */
export interface AssetAggregation {
  asset: string;
  fragments: TradeFragmentWithStats[];
  total_invested: number;
  total_pnl_eur: number;
  total_pnl_pct: number;
  pending_orders_count: number;
  fragment_count: number;
  avg_entry_price: number;
  current_price: number;
}

/**
 * Aggregates trade fragments by asset
 * @param trades Array of trade fragments with stats
 * @returns Map of asset -> aggregated data
 */
export function aggregateByAsset(trades: TradeFragmentWithStats[]): Map<string, AssetAggregation> {
  const assetMap = new Map<string, AssetAggregation>();

  for (const trade of trades) {
    const asset = trade.fragment.asset;

    if (!assetMap.has(asset)) {
      assetMap.set(asset, {
        asset,
        fragments: [],
        total_invested: 0,
        total_pnl_eur: 0,
        total_pnl_pct: 0,
        pending_orders_count: 0,
        fragment_count: 0,
        avg_entry_price: 0,
        current_price: trade.current_price
      });
    }

    const agg = assetMap.get(asset)!;
    agg.fragments.push(trade);
    agg.total_invested += trade.fragment.capital_invested;
    agg.total_pnl_eur += trade.total_pnl_eur;
    agg.pending_orders_count += trade.orders.filter(o => o.status === 'pending').length;
    agg.fragment_count += 1;
    agg.current_price = trade.current_price;
  }

  // Calculate averages and percentages
  for (const agg of assetMap.values()) {
    agg.total_pnl_pct = agg.total_invested > 0 ? (agg.total_pnl_eur / agg.total_invested) * 100 : 0;

    const totalQuantity = agg.fragments.reduce((sum, f) => sum + f.fragment.quantity, 0);
    const weightedEntryPrice = agg.fragments.reduce(
      (sum, f) => sum + (f.fragment.entry_price * f.fragment.quantity),
      0
    );
    agg.avg_entry_price = totalQuantity > 0 ? weightedEntryPrice / totalQuantity : 0;
  }

  return assetMap;
}
