import type { KeyboardEvent } from 'react'
import type { NPCCardProps, PortfolioData, TanjiroData } from '../types'

// Helper to check if data is PortfolioData
function isPortfolioData(data: any): data is PortfolioData {
  return data && 'equity_usd' in data && 'top_holdings' in data
}

// Helper to check if data is Tanjiro-specific
function isTanjiroData(data: any): data is TanjiroData {
  return data && 'market_score' in data && 'pillars' in data
}

// Helper to get pillar color based on score
function getPillarColor(score: number): string {
  if (score >= 70) return '#4ade80' // Green
  if (score >= 50) return '#fbbf24' // Yellow
  return '#f87171' // Red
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
        <div className="npc-header-left">
          {name === 'Tanjiro' && (
            <img src="/tanjiro.png" alt="Tanjiro" className="npc-avatar" />
          )}
          <h3 className="npc-name">{name}</h3>
        </div>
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

            {/* Tanjiro-specific modal (Market Health Dashboard) */}
            {details && isExpanded && isTanjiroData(details) && (
              <div className="npc-details">
                {/* Score Overview */}
                <div className="tanjiro-score-overview">
                  <div className="score-circle">
                    <span className="score-value">{details.market_score}</span>
                    <span className="score-label">/100</span>
                  </div>
                  <div className="score-state">{details.state}</div>
                </div>

                {/* 3 Pillars Breakdown */}
                <div className="tanjiro-pillars">
                  <h4 className="pillars-title">Análise por Pilar</h4>
                  <div className="pillars-grid">
                    {/* BTC Health */}
                    <div className="pillar-card">
                      <div className="pillar-header">
                        <span className="pillar-name">BTC Health</span>
                        <span
                          className="pillar-score"
                          style={{ color: getPillarColor(details.pillars.btc_health.score) }}
                        >
                          {details.pillars.btc_health.score}/100
                        </span>
                      </div>
                      <div className="pillar-metrics">
                        <div className="metric-row">
                          <span>Tendência:</span>
                          <span>{details.pillars.btc_health.trend_direction}</span>
                        </div>
                        <div className="metric-row">
                          <span>Dominância:</span>
                          <span>{details.pillars.btc_health.dominance}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Altcoins Health */}
                    <div className="pillar-card">
                      <div className="pillar-header">
                        <span className="pillar-name">Altcoins Health</span>
                        <span
                          className="pillar-score"
                          style={{ color: getPillarColor(details.pillars.alts_health.score) }}
                        >
                          {details.pillars.alts_health.score}/100
                        </span>
                      </div>
                      <div className="pillar-metrics">
                        <div className="metric-row">
                          <span>Acima EMA50:</span>
                          <span>{details.pillars.alts_health.above_ema50_pct}%</span>
                        </div>
                        <div className="metric-row">
                          <span>Em zona compra:</span>
                          <span>{details.pillars.alts_health.buy_zone_pct}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Sentiment/Risk */}
                    <div className="pillar-card">
                      <div className="pillar-header">
                        <span className="pillar-name">Sentiment/Risk</span>
                        <span
                          className="pillar-score"
                          style={{ color: getPillarColor(details.pillars.sentiment_risk.score) }}
                        >
                          {details.pillars.sentiment_risk.score}/100
                        </span>
                      </div>
                      <div className="pillar-metrics">
                        <div className="metric-row">
                          <span>Fear & Greed:</span>
                          <span>{details.pillars.sentiment_risk.fear_greed_index}/100</span>
                        </div>
                        <div className="metric-row">
                          <span>Estado:</span>
                          <span>{details.pillars.sentiment_risk.fear_greed_classification}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RSI Values Table */}
                {details.pillars.alts_health.rsi_values && (
                  <div className="tanjiro-rsi-table">
                    <h4 className="rsi-title">RSI por Asset (1h)</h4>
                    <div className="rsi-grid">
                      {Object.entries(details.pillars.alts_health.rsi_values).map(([symbol, rsi]) => {
                        const rsiValue = rsi as number
                        return (
                          <div key={symbol} className="rsi-row">
                            <span className="rsi-symbol">{symbol.replace('USDT', '')}</span>
                            <span
                              className="rsi-value"
                              style={{
                                color: rsiValue < 30 ? '#4ade80' : rsiValue > 70 ? '#f87171' : '#fbbf24'
                              }}
                            >
                              {rsiValue}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Gates Applied */}
                {details.gates_applied && details.gates_applied.length > 0 && (
                  <div className="tanjiro-gates">
                    <h4 className="gates-title">Alertas Aplicados</h4>
                    <ul className="gates-list">
                      {details.gates_applied.map((gate, idx) => (
                        <li key={idx} className="gate-item">⚠️ {gate}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Bonuses/Penalties */}
                {(details.events.bonuses.length > 0 || details.events.penalties.length > 0) && (
                  <div className="tanjiro-events">
                    {details.events.bonuses.length > 0 && (
                      <div className="events-section">
                        <h4 className="events-title bonus">Bónus</h4>
                        <ul className="events-list">
                          {details.events.bonuses.map((bonus, idx) => (
                            <li key={idx} className="event-item bonus">✓ {bonus}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {details.events.penalties.length > 0 && (
                      <div className="events-section">
                        <h4 className="events-title penalty">Penalizações</h4>
                        <ul className="events-list">
                          {details.events.penalties.map((penalty, idx) => (
                            <li key={idx} className="event-item penalty">✗ {penalty}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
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
