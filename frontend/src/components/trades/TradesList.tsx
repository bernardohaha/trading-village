import React, { useState, useMemo, useEffect } from 'react';
import TradeCard from './TradeCard';
import AssetAggregationCard from './AssetAggregationCard';
import CreateTradeModal from './CreateTradeModal';
import type { TradeFragmentWithStats } from '../../types/trades';
import { aggregateByAsset } from '../../utils/pnlUtils';

interface GroupedTrades {
  today: TradeFragmentWithStats[];
  thisWeek: TradeFragmentWithStats[];
  older: TradeFragmentWithStats[];
}

function groupTradesByTime(trades: TradeFragmentWithStats[]): GroupedTrades {
  const now = new Date();
  const today_start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const week_start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  return {
    today: trades.filter(t => new Date(t.fragment.entry_timestamp) >= today_start),
    thisWeek: trades.filter(t => {
      const date = new Date(t.fragment.entry_timestamp);
      return date < today_start && date >= week_start;
    }),
    older: trades.filter(t => new Date(t.fragment.entry_timestamp) < week_start)
  };
}

interface TradesListProps {
  trades: TradeFragmentWithStats[];
  isLoading: boolean;
  selectedId: number | null;
  onSelectTrade: (id: number) => void;
  filterStatus: 'open' | 'closed';
  onFilterChange: (status: 'open' | 'closed') => void;
}

const TradesList: React.FC<TradesListProps> = ({
  trades,
  isLoading,
  selectedId,
  onSelectTrade,
  filterStatus,
  onFilterChange,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);

  // View mode: 'fragment' or 'asset'
  const [viewMode, setViewMode] = useState<'fragment' | 'asset'>(() => {
    const saved = localStorage.getItem('trades_view_mode');
    return (saved === 'asset' || saved === 'fragment') ? saved : 'fragment';
  });

  // Save view mode preference
  useEffect(() => {
    localStorage.setItem('trades_view_mode', viewMode);
  }, [viewMode]);

  // Group trades by time
  const grouped = useMemo(() => groupTradesByTime(trades), [trades]);

  // Aggregate by asset
  const assetAggregations = useMemo(() => {
    const aggMap = aggregateByAsset(trades);
    return Array.from(aggMap.values()).sort((a, b) => b.total_invested - a.total_invested);
  }, [trades]);

  return (
    <div className="trades-list">
      {/* Header */}
      <div className="trades-list-header">
        <h2>Trade Fragments</h2>
        <button className="btn-create" onClick={() => setShowCreateModal(true)}>
          + Novo Trade
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          className={filterStatus === 'open' ? 'active' : ''}
          onClick={() => onFilterChange('open')}
        >
          Abertos
        </button>
        <button
          className={filterStatus === 'closed' ? 'active' : ''}
          onClick={() => onFilterChange('closed')}
        >
          Histórico
        </button>
      </div>

      {/* View Mode Toggle */}
      <div className="view-mode-toggle">
        <button
          className={viewMode === 'fragment' ? 'active' : ''}
          onClick={() => setViewMode('fragment')}
        >
          📋 Fragmentos
        </button>
        <button
          className={viewMode === 'asset' ? 'active' : ''}
          onClick={() => setViewMode('asset')}
        >
          💎 Por Ativo
        </button>
      </div>

      {/* Trade Cards */}
      <div className="trades-cards">
        {isLoading ? (
          <p className="loading-message">Carregando...</p>
        ) : trades.length === 0 ? (
          <p className="empty-message">Nenhum trade encontrado</p>
        ) : viewMode === 'fragment' ? (
          <>
            {/* Fragment View - Time-based Grouping */}
            {grouped.today.length > 0 && (
              <div className="trade-group">
                <h3 className="group-header">HOJE ({grouped.today.length})</h3>
                {grouped.today.map((trade) => (
                  <TradeCard
                    key={trade.fragment.id}
                    trade={trade}
                    isSelected={selectedId === trade.fragment.id}
                    onSelect={() => onSelectTrade(trade.fragment.id)}
                  />
                ))}
              </div>
            )}

            {grouped.thisWeek.length > 0 && (
              <div className="trade-group">
                <h3 className="group-header">ESTA SEMANA ({grouped.thisWeek.length})</h3>
                {grouped.thisWeek.map((trade) => (
                  <TradeCard
                    key={trade.fragment.id}
                    trade={trade}
                    isSelected={selectedId === trade.fragment.id}
                    onSelect={() => onSelectTrade(trade.fragment.id)}
                  />
                ))}
              </div>
            )}

            {grouped.older.length > 0 && (
              <div className="trade-group">
                <h3 className="group-header">MAIS ANTIGA ({grouped.older.length})</h3>
                {grouped.older.map((trade) => (
                  <TradeCard
                    key={trade.fragment.id}
                    trade={trade}
                    isSelected={selectedId === trade.fragment.id}
                    onSelect={() => onSelectTrade(trade.fragment.id)}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Asset View - Aggregated by Asset */}
            {assetAggregations.map((agg) => (
              <AssetAggregationCard
                key={agg.asset}
                aggregation={agg}
                selectedId={selectedId}
                onSelectTrade={onSelectTrade}
              />
            ))}
          </>
        )}
      </div>

      {/* Create Trade Modal */}
      {showCreateModal && <CreateTradeModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
};

export default TradesList;
