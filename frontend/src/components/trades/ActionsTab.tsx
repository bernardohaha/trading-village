import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tradesApi } from '../../services/tradesApi';
import type { TradeFragmentWithStats } from '../../types/trades';
import CurrencyIcon from '../CurrencyIcon';

interface ActionsTabProps {
  trade: TradeFragmentWithStats;
}

const ActionsTab: React.FC<ActionsTabProps> = ({ trade }) => {
  const [targetPrice, setTargetPrice] = useState('');
  const [percentage, setPercentage] = useState('');
  const queryClient = useQueryClient();

  const createOrderMutation = useMutation({
    mutationFn: (data: { target_price: number; percentage: number }) =>
      tradesApi.createOrder(trade.fragment.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades', trade.fragment.id] });
      setTargetPrice('');
      setPercentage('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(targetPrice);
    const pct = parseFloat(percentage);

    if (price <= 0 || pct <= 0 || pct > 100) {
      alert('Valores inválidos');
      return;
    }

    createOrderMutation.mutate({ target_price: price, percentage: pct });
  };

  const setQuickPercentage = (pct: number) => {
    setPercentage(pct.toString());
  };

  // Enhanced preview calculations
  const price = parseFloat(targetPrice);
  const pct = parseFloat(percentage);
  const isValidInput = !isNaN(price) && !isNaN(pct) && price > 0 && pct > 0 && pct <= 100;

  const expectedQuantity = (pct / 100) * trade.remaining_quantity;
  const expectedValue = expectedQuantity * price;
  const expectedPnl = (price - trade.fragment.entry_price) * expectedQuantity;
  const remainingQuantity = trade.remaining_quantity - expectedQuantity;
  const remainingValue = remainingQuantity * trade.current_price;
  const pctOfOriginalSold = ((trade.fragment.quantity - remainingQuantity) / trade.fragment.quantity) * 100;
  const pctOfOriginalRemaining = 100 - pctOfOriginalSold;

  // Warning messages
  let warningMessage = '';
  if (isValidInput) {
    if (price < trade.fragment.entry_price) {
      warningMessage = '⚠️ Preço abaixo da entrada - vais realizar prejuízo';
    } else if (price < trade.current_price * 0.95) {
      warningMessage = '⚠️ Preço alvo abaixo do preço atual (-5%)';
    } else if (pct === 100) {
      warningMessage = '⚠️ Isto fecha completamente o fragmento';
    }
  }

  return (
    <div className="actions-tab">
      <h3>Criar Ordem de Venda Parcial</h3>

      <form onSubmit={handleSubmit} className="create-order-form">
        <div className="form-group">
          <label>Preço Alvo (€)</label>
          <input
            type="number"
            step="0.0001"
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            placeholder="2.10"
            required
          />
        </div>

        <div className="form-group">
          <label>Percentagem da Posição Restante (%)</label>
          <input
            type="number"
            step="1"
            min="1"
            max="100"
            value={percentage}
            onChange={(e) => setPercentage(e.target.value)}
            placeholder="25"
            required
          />
          <div className="quick-buttons">
            <button type="button" onClick={() => setQuickPercentage(10)}>
              10%
            </button>
            <button type="button" onClick={() => setQuickPercentage(20)}>
              20%
            </button>
            <button type="button" onClick={() => setQuickPercentage(30)}>
              30%
            </button>
            <button type="button" onClick={() => setQuickPercentage(50)}>
              50%
            </button>
            <button type="button" onClick={() => setQuickPercentage(100)}>
              100%
            </button>
          </div>
        </div>

        {/* Enhanced Preview */}
        {isValidInput && (
          <div className={`order-preview enhanced ${warningMessage ? 'has-warning' : ''}`}>
            <div className="preview-header">
              <span>💰 PREVIEW DA VENDA</span>
            </div>

            <div className="preview-content">
              <p>
                <span>Vais vender:</span>
                <strong>
                  {expectedQuantity.toFixed(4)} <CurrencyIcon currency={trade.fragment.asset} size={16} /> (~{expectedValue.toFixed(2)}€)
                </strong>
              </p>
              <p>
                <span>PNL esperado:</span>
                <strong className={expectedPnl >= 0 ? 'positive' : 'negative'}>
                  {expectedPnl >= 0 ? '+' : ''}
                  {expectedPnl.toFixed(2)}€
                  {expectedPnl >= 0 ? ' ✅' : ''}
                </strong>
              </p>
              <p>
                <span>Fica com:</span>
                <strong>
                  {remainingQuantity.toFixed(4)} <CurrencyIcon currency={trade.fragment.asset} size={16} /> (~{remainingValue.toFixed(2)}€)
                </strong>
              </p>

              <div className="position-bar">
                <div className="bar-label">
                  <span>% da posição original:</span>
                  <span>{pctOfOriginalRemaining.toFixed(1)}% restante</span>
                </div>
                <div className="bar-container">
                  <div className="bar-fill" style={{ width: `${pctOfOriginalSold}%` }}></div>
                </div>
                <div className="bar-text">{pctOfOriginalSold.toFixed(1)}% vendido</div>
              </div>

              {warningMessage && (
                <div className="preview-warning">
                  {warningMessage}
                </div>
              )}
            </div>
          </div>
        )}

        <button type="submit" className="submit-btn" disabled={createOrderMutation.isPending}>
          {createOrderMutation.isPending ? 'Criando...' : 'Criar Ordem'}
        </button>
      </form>

      {/* Info */}
      <div className="info-box">
        <p>
          <strong>Quantidade restante:</strong> {trade.remaining_quantity.toFixed(4)} <CurrencyIcon currency={trade.fragment.asset} size={16} />
        </p>
        <p>
          <strong>Preço de entrada:</strong> {trade.fragment.entry_price.toFixed(4)}€
        </p>
        <p>
          <strong>Preço atual:</strong> {trade.current_price.toFixed(4)}€
        </p>
      </div>
    </div>
  );
};

export default ActionsTab;
