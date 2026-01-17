import type { KeyboardEvent } from 'react'
import type { NPCCardProps, PortfolioData } from '../types'

// Helper to check if data is PortfolioData
function isPortfolioData(data: any): data is PortfolioData {
  return data && 'equity_usd' in data && 'top_holdings' in data
}

/**
 * NPCCard Component - Displays a single NPC with their analysis
 */
function NPCCard({
  name,
  role,
  data,
  details,
  isLoading,
  isExpanded,
  onToggle,
}: NPCCardProps) {
  const currency = new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  })
  const number = new Intl.NumberFormat('pt-PT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  const pnlClass =
    details && isPortfolioData(details) && details.pnl_24h_usd !== 0
      ? details.pnl_24h_usd > 0
        ? 'pnl-positive'
        : 'pnl-negative'
      : 'pnl-neutral'

  const isClickable = Boolean(onToggle)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onToggle) {
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onToggle()
    }
  }

  return (
    <div
      className={`npc-card ${isExpanded ? 'expanded' : ''}`}
      onClick={onToggle}
      onKeyDown={handleKeyDown}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
    >
      <div className="npc-header">
        <h3 className="npc-name">{name}</h3>
        <span className="npc-role">{role}</span>
      </div>

      <div className="npc-content">
        {isLoading ? (
          <p className="loading">Carregando...</p>
        ) : data ? (
          <>
            <p className="npc-summary">{data.summary}</p>
            <span className="npc-timestamp">
              Atualizado: {new Date(data.last_updated).toLocaleTimeString('pt-PT')}
            </span>
            {details && onToggle && (
              <button
                className="npc-toggle"
                onClick={(event) => {
                  event.stopPropagation()
                  onToggle()
                }}
                type="button"
              >
                {isExpanded ? 'Ocultar detalhes' : 'Ver detalhes'}
              </button>
            )}
            {/* Shikamaru-specific modal (Portfolio details) */}
            {details && isExpanded && isPortfolioData(details) && (
              <div className="npc-details">
                <div className="details-grid">
                  <div className="details-item">
                    <span className="details-label">Equity</span>
                    <span className="details-value">
                      {currency.format(details.equity_usd)}
                    </span>
                  </div>
                  <div className="details-item">
                    <span className="details-label">PnL 24h</span>
                    <span className={`details-value ${pnlClass}`}>
                      {number.format(details.pnl_24h_percent)}% ({currency.format(details.pnl_24h_usd)})
                    </span>
                  </div>
                  <div className="details-item">
                    <span className="details-label">Ordens abertas</span>
                    <span className="details-value">{details.open_orders}</span>
                  </div>
                  <div className="details-item">
                    <span className="details-label">Trades 24h</span>
                    <span className="details-value">{details.trades_24h}</span>
                  </div>
                </div>
                <div className="details-holdings">
                  <span className="details-label">Top holdings</span>
                  {details.top_holdings.length === 0 ? (
                    <p className="details-empty">Sem dados.</p>
                  ) : (
                    <ul className="details-list">
                      <li className="details-row details-header">
                        <span className="details-asset">Ativo</span>
                        <span className="details-amount">Qtd</span>
                        <span className="details-usd">USD</span>
                      </li>
                      {details.top_holdings.map((holding) => (
                        <li key={holding.asset} className="details-row">
                          <span className="details-asset">{holding.asset}</span>
                          <span className="details-amount">
                            {new Intl.NumberFormat('pt-PT', {
                              minimumFractionDigits: 4,
                              maximumFractionDigits: 4,
                            }).format(holding.total)}
                          </span>
                          <span className="details-usd">
                            {currency.format(holding.usd_value)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="placeholder">Em breve...</p>
        )}
      </div>
    </div>
  )
}

export default NPCCard
