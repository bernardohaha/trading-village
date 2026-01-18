import React from 'react';
import type { TradeFragmentWithStats } from '../../types/trades';
import CurrencyIcon from '../CurrencyIcon';
import { formatRelativeTime } from '../../utils/dateUtils';

interface StatsTabProps {
  trade: TradeFragmentWithStats;
}

const StatsTab: React.FC<StatsTabProps> = ({ trade }) => {
  const { fragment, current_price, remaining_quantity, current_value, executed_pnl_eur, unrealized_pnl_eur } = trade;

  return (
    <div className="stats-tab">
      <div className="stat-group">
        <h3>Informação de Entrada</h3>
        <div className="stat-row">
          <span>Capital investido:</span>
          <strong>{fragment.capital_invested.toFixed(2)}€</strong>
        </div>
        <div className="stat-row">
          <span>Preço de entrada:</span>
          <strong>{fragment.entry_price.toFixed(4)}€</strong>
        </div>
        <div className="stat-row">
          <span>Quantidade inicial:</span>
          <strong>
            {fragment.quantity.toFixed(4)} <CurrencyIcon currency={fragment.asset} size={16} />
          </strong>
        </div>
        <div className="stat-row">
          <span>Data de entrada:</span>
          <strong title={new Date(fragment.entry_timestamp).toLocaleString()}>
            {formatRelativeTime(fragment.entry_timestamp)}
          </strong>
        </div>
      </div>

      <div className="stat-group">
        <h3>Posição Atual</h3>
        <div className="stat-row">
          <span>Preço atual:</span>
          <strong>{current_price.toFixed(4)}€</strong>
        </div>
        <div className="stat-row">
          <span>Quantidade restante:</span>
          <strong>
            {remaining_quantity.toFixed(4)} <CurrencyIcon currency={fragment.asset} size={16} />
          </strong>
        </div>
        <div className="stat-row">
          <span>Valor atual:</span>
          <strong>{current_value.toFixed(2)}€</strong>
        </div>
      </div>

      <div className="stat-group pnl-breakdown">
        <h3>💰 Análise de P&L</h3>

        <div className="pnl-split-cards">
          {/* Realized Card */}
          <div className="pnl-card realized">
            <div className="pnl-card-header">
              <span className="pnl-icon">✅</span>
              <span className="pnl-title">REALIZADO</span>
            </div>
            <div className="pnl-card-value positive">
              {executed_pnl_eur >= 0 ? '+' : ''}
              {executed_pnl_eur.toFixed(2)}€
            </div>
            <div className="pnl-card-hint">já no bolso</div>
          </div>

          {/* Unrealized Card */}
          <div className="pnl-card unrealized">
            <div className="pnl-card-header">
              <span className="pnl-icon">📊</span>
              <span className="pnl-title">NÃO REALIZADO</span>
            </div>
            <div className="pnl-card-value">
              {unrealized_pnl_eur >= 0 ? '+' : ''}
              {unrealized_pnl_eur.toFixed(2)}€
            </div>
            <div className="pnl-card-hint">depende do preço</div>
          </div>
        </div>

        {/* Composition Bar */}
        <div className="pnl-composition">
          <div className="composition-label">
            <span>Composição:</span>
          </div>
          <div className="composition-bars">
            <div className="composition-bar realized-bar">
              <div
                className="bar-fill"
                style={{
                  width: `${trade.total_pnl_eur !== 0 ? (Math.abs(executed_pnl_eur) / Math.abs(trade.total_pnl_eur)) * 100 : 50}%`
                }}
              ></div>
              <span className="bar-label">
                {trade.total_pnl_eur !== 0 ? ((Math.abs(executed_pnl_eur) / Math.abs(trade.total_pnl_eur)) * 100).toFixed(0) : 50}% Realizado
              </span>
            </div>
            <div className="composition-bar unrealized-bar">
              <div
                className="bar-fill"
                style={{
                  width: `${trade.total_pnl_eur !== 0 ? (Math.abs(unrealized_pnl_eur) / Math.abs(trade.total_pnl_eur)) * 100 : 50}%`
                }}
              ></div>
              <span className="bar-label">
                {trade.total_pnl_eur !== 0 ? ((Math.abs(unrealized_pnl_eur) / Math.abs(trade.total_pnl_eur)) * 100).toFixed(0) : 50}% Não Realizado
              </span>
            </div>
          </div>
        </div>

        {/* Total */}
        <div className="pnl-total">
          <span>TOTAL:</span>
          <strong className={trade.total_pnl_eur >= 0 ? 'positive' : 'negative'}>
            {trade.total_pnl_eur >= 0 ? '+' : ''}
            {trade.total_pnl_eur.toFixed(2)}€ ({trade.total_pnl_pct >= 0 ? '+' : ''}
            {trade.total_pnl_pct.toFixed(1)}%)
          </strong>
        </div>
      </div>
    </div>
  );
};

export default StatsTab;
