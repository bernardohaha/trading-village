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
  details?: PortfolioData
  isLoading?: boolean
  isExpanded?: boolean
  onToggle?: () => void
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
