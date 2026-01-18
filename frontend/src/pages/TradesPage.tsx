import React, { useState, useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tradesApi } from '../services/tradesApi';
import PortfolioPNLHeader from '../components/trades/PortfolioPNLHeader';
import TradesList from '../components/trades/TradesList';
import TradeDetails from '../components/trades/TradeDetails';
import '../styles/trades.css';

const TradesPage: React.FC = () => {
  const [selectedFragmentId, setSelectedFragmentId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<'open' | 'closed'>('open');

  const { data: trades, isLoading } = useQuery({
    queryKey: ['trades', { status: filterStatus }],
    queryFn: () => tradesApi.listTrades(filterStatus).then(res => res.data),
    refetchInterval: 30000, // Poll every 30s for price updates
  });

  // Memoize trades array to prevent unnecessary re-renders
  const memoizedTrades = useMemo(() => trades || [], [trades]);

  // Memoize callback to prevent TradesList re-renders
  const handleSelectTrade = useCallback((id: number) => {
    setSelectedFragmentId(id);
  }, []);

  // Memoize callback to prevent TradesList re-renders
  const handleFilterChange = useCallback((status: 'open' | 'closed') => {
    setFilterStatus(status);
  }, []);

  return (
    <div className="trades-page">
      {/* Portfolio PNL Header - Only show for open trades */}
      {filterStatus === 'open' && trades && trades.length > 0 && (
        <PortfolioPNLHeader trades={trades} />
      )}

      <div className="trades-layout">
        {/* Left Panel: List */}
        <TradesList
          trades={memoizedTrades}
          isLoading={isLoading}
          selectedId={selectedFragmentId}
          onSelectTrade={handleSelectTrade}
          filterStatus={filterStatus}
          onFilterChange={handleFilterChange}
        />

        {/* Right Panel: Details */}
        <TradeDetails fragmentId={selectedFragmentId} />
      </div>
    </div>
  );
};

export default TradesPage;
