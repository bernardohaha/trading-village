/**
 * TypeScript types for Trade Fragments and Partial Orders
 */

export interface TradeFragment {
  id: number;
  asset: string;
  capital_invested: number;
  entry_price: number;
  quantity: number;
  entry_timestamp: string;
  source: 'manual' | 'binance_import';
  status: 'open' | 'closed';
  closed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PartialOrder {
  id: number;
  fragment_id: number;
  target_price: number;
  percentage: number;
  quantity_to_sell: number;
  status: 'pending' | 'executed' | 'cancelled';
  executed_at?: string;
  execution_price?: number;
  execution_quantity?: number;
  pnl_eur?: number;
  created_at: string;
  updated_at: string;
}

export interface TradeFragmentWithStats {
  fragment: TradeFragment;
  current_price: number;
  remaining_quantity: number;
  current_value: number;
  total_pnl_eur: number;
  total_pnl_pct: number;
  executed_pnl_eur: number;
  unrealized_pnl_eur: number;
  orders: PartialOrder[];
}

export interface CreateTradeRequest {
  asset: string;
  capital_invested: number;
  entry_price: number;
}

export interface CreateOrderRequest {
  target_price: number;
  percentage: number;
}

export interface ExecuteOrderRequest {
  execution_price: number;
}

export interface SasukeSuggestion {
  fragment_id: number;
  asset: string;
  pnl_pct: number;
  message: string;
}

export interface SasukeData {
  open_orders_count: number;
  pnl_today_eur: number;
  pnl_today_pct: number;
  suggestions: SasukeSuggestion[];
  total_fragments_open: number;
}
