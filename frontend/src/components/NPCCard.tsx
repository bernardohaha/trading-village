import type { KeyboardEvent } from 'react'
import type { NPCCardProps, PortfolioData, TanjiroData } from '../types'
import CurrencyIcon from './CurrencyIcon'
import GlassPanel from './ui/GlassPanel'
import ChakraBar from './ui/ChakraBar'

// Helper to check if data is PortfolioData
function isPortfolioData(data: any): data is PortfolioData {
  return data && 'equity_usd' in data && 'top_holdings' in data
}

// Helper to check if data is Tanjiro-specific
function isTanjiroData(data: any): data is TanjiroData {
  return data && 'market_score' in data && 'pillars' in data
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
  onClick,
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

  // Determine PnL color class
  const pnlColorClass =
    details && isPortfolioData(details) && details.pnl_24h_usd !== 0
      ? details.pnl_24h_usd > 0
        ? 'text-healing-green'
        : 'text-red-500'
      : 'text-white'

  const isClickable = Boolean(onToggle || onClick)
  const handleClick = onClick || onToggle

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!handleClick) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleClick()
    }
  }

  return (
    <GlassPanel
      className={`p-6 transition-all duration-300 hover:-translate-y-1 hover:border-chakra-blue/50 group relative overflow-hidden ${isClickable ? 'cursor-pointer' : ''
        } ${isExpanded ? 'ring-1 ring-chakra-blue' : ''}`}
    >
      <div
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role={isClickable ? 'button' : undefined}
        tabIndex={isClickable ? 0 : undefined}
        className="h-full"
      >
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            {['Tanjiro', 'Shikamaru', 'Sasuke'].includes(name) && (
              <div className="w-12 h-12 rounded-lg bg-midnight/50 border border-white/10 overflow-hidden flex items-center justify-center">
                <img src={`/${name.toLowerCase()}.png`} alt={name} className="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <h3 className="text-xl font-bold text-chakra-blue font-pixel">{name}</h3>
              <span className="text-xs text-gray-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">{role}</span>
            </div>
          </div>
        </div>


        <div className="min-h-[80px]">
          {isLoading ? (
            <p className="text-chakra-blue/50 animate-pulse italic">Carregando jutsu...</p>
          ) : data ? (
            <>
              <p className="text-sm text-gray-200 leading-relaxed mb-3 font-sans opacity-90">{data.summary}</p>
              <div className="text-[10px] text-gray-500 font-mono italic mb-4">
                Atualizado: {new Date(data.last_updated).toLocaleTimeString('pt-PT')}
              </div>

              {details && onToggle && (
                <button
                  className="mt-2 w-full py-2 bg-chakra-blue/10 hover:bg-chakra-blue/20 text-chakra-blue text-xs font-bold uppercase tracking-widest rounded border border-chakra-blue/30 hover:border-chakra-blue transition-all"
                  onClick={(event) => {
                    event.stopPropagation()
                    onToggle()
                  }}
                  type="button"
                >
                  {isExpanded ? 'Ocultar Pergaminho' : 'Abrir Pergaminho'}
                </button>
              )}

              {/* Shikamaru Details */}
              {details && isExpanded && isPortfolioData(details) && (
                <div className="mt-4 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-white/5 p-3 rounded border border-white/5">
                      <span className="text-[10px] uppercase text-gray-400 block mb-1">Equity</span>
                      <span className="text-lg font-bold text-white">{currency.format(details.equity_usd)}</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded border border-white/5">
                      <span className="text-[10px] uppercase text-gray-400 block mb-1">PnL 24h</span>
                      <span className={`text-lg font-bold ${pnlColorClass}`}>
                        {number.format(details.pnl_24h_percent)}%
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs uppercase text-gray-500 font-bold block mb-2">Top Holdings</span>
                    {details.top_holdings.map((holding) => (
                      <div key={holding.asset} className="flex items-center justify-between text-sm bg-black/20 p-2 rounded">
                        <div className="flex items-center gap-2">
                          <CurrencyIcon currency={holding.asset} size={16} />
                          <span className="font-bold text-chakra-blue">{holding.asset}</span>
                        </div>
                        <span className="text-gray-300">{currency.format(holding.usd_value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tanjiro Details */}
              {details && isExpanded && isTanjiroData(details) && (
                <div className="mt-4 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-center gap-4 bg-chakra-blue/5 p-4 rounded-lg border border-chakra-blue/20 mb-4">
                    <div className="text-4xl font-bold text-chakra-blue">{details.market_score}</div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400 uppercase">Market Score</span>
                      <span className="text-sm font-bold text-white">{details.state}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {/* Pillars */}
                    <div className="grid grid-cols-1 gap-2">
                      <ChakraBar
                        label="BTC Health"
                        value={details.pillars.btc_health.score}
                        max={100}
                        colorClass={details.pillars.btc_health.score > 50 ? 'bg-healing-green' : 'bg-red-500'}
                      />
                      <ChakraBar
                        label="Altcoins"
                        value={details.pillars.alts_health.score}
                        max={100}
                        colorClass={details.pillars.alts_health.score > 50 ? 'bg-healing-green' : 'bg-red-500'}
                      />
                      <ChakraBar
                        label="Sentiment"
                        value={details.pillars.sentiment_risk.score}
                        max={100}
                        colorClass={details.pillars.sentiment_risk.score > 50 ? 'bg-healing-green' : 'bg-red-500'}
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-gray-600 italic text-sm">A aguardar missão...</p>
          )}
        </div>
      </div>
    </GlassPanel>
  )
}

export default NPCCard
