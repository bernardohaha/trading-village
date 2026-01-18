/**
 * Trading Village TypeScript Type Definitions
 */

export interface NPCData {
  npc_name: string
  summary: string
  last_updated: string
  data?: Record<string, any>
}

export interface NPCCardProps {
  name: string
  role: string
  data?: NPCData
  details?: PortfolioData | TanjiroData | Record<string, any>
  isLoading?: boolean
  isExpanded?: boolean
  onToggle?: () => void
  onClick?: () => void
}

export interface Holding {
  asset: string
  total: number
  usd_value: number
}

export interface PortfolioData {
  equity_usd: number
  pnl_24h_percent: number
  pnl_24h_usd: number
  open_orders: number
  trades_24h: number
  top_holdings: Holding[]
}

// Tanjiro-specific types
export interface TanjiroPillar {
  score: number
  [key: string]: any  // Additional metrics vary by pillar
}

export interface TanjiroCalculation {
  base_score: number
  gate_multiplier: number
  gated_score: number
  bonus_value: number
  final_score: number
}

export interface TanjiroEvents {
  bonuses: string[]
  penalties: string[]
}

export interface TanjiroData {
  market_score: number
  state: string
  pillars: {
    btc_health: TanjiroPillar
    alts_health: TanjiroPillar
    sentiment_risk: TanjiroPillar
  }
  calculation: TanjiroCalculation
  gates_applied: string[]
  events: TanjiroEvents
  updated_at: string
}
