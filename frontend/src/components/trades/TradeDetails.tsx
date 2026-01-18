import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tradesApi } from '../../services/tradesApi';
import OrdersTab from './OrdersTab';
import StatsTab from './StatsTab';
import ActionsTab from './ActionsTab';
import CurrencyIcon from '../CurrencyIcon';

interface TradeDetailsProps {
  fragmentId: number | null;
}

const TradeDetails: React.FC<TradeDetailsProps> = ({ fragmentId }) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'stats' | 'actions'>('orders');

  const { data: trade, isLoading } = useQuery({
    queryKey: ['trades', fragmentId],
    queryFn: () => tradesApi.getTrade(fragmentId!).then((res) => res.data),
    enabled: !!fragmentId,
    refetchInterval: 30000,
  });

  if (!fragmentId) {
    return (
      <div className="trade-details empty">
        <p>Seleciona um trade para ver detalhes</p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="trade-details loading">Carregando...</div>;
  }

  if (!trade) {
    return <div className="trade-details error">Trade não encontrado</div>;
  }

  return (
    <div className="trade-details">
      {/* Header */}
      <div className="trade-details-header">
        <h2>
          <CurrencyIcon currency={trade.fragment.asset} size={28} />
        </h2>
        <div className="pnl-summary">
          <span className={trade.total_pnl_eur >= 0 ? 'positive' : 'negative'}>
            {trade.total_pnl_eur >= 0 ? '+' : ''}
            {trade.total_pnl_eur.toFixed(2)}€ ({trade.total_pnl_pct >= 0 ? '+' : ''}
            {trade.total_pnl_pct.toFixed(1)}%)
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="trade-details-tabs">
        <button
          className={activeTab === 'orders' ? 'active' : ''}
          onClick={() => setActiveTab('orders')}
        >
          Ordens
        </button>
        <button
          className={activeTab === 'stats' ? 'active' : ''}
          onClick={() => setActiveTab('stats')}
        >
          Estatísticas
        </button>
        <button
          className={activeTab === 'actions' ? 'active' : ''}
          onClick={() => setActiveTab('actions')}
        >
          Ações
        </button>
      </div>

      {/* Tab Content */}
      <div className="trade-details-content">
        {activeTab === 'orders' && <OrdersTab trade={trade} />}
        {activeTab === 'stats' && <StatsTab trade={trade} />}
        {activeTab === 'actions' && <ActionsTab trade={trade} />}
      </div>
    </div>
  );
};

export default TradeDetails;
