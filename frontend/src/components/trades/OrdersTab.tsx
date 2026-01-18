import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tradesApi } from '../../services/tradesApi';
import type { TradeFragmentWithStats, PartialOrder } from '../../types/trades';
import { formatRelativeTime } from '../../utils/dateUtils';
import OrderProximityTracker from './OrderProximityTracker';

interface OrdersTabProps {
  trade: TradeFragmentWithStats;
}

const OrdersTab: React.FC<OrdersTabProps> = ({ trade }) => {
  const queryClient = useQueryClient();

  const executeMutation = useMutation({
    mutationFn: ({ orderId, price }: { orderId: number; price: number }) =>
      tradesApi.executeOrder(trade.fragment.id, orderId, { execution_price: price }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades', trade.fragment.id] });
      queryClient.invalidateQueries({ queryKey: ['trades', { status: 'open' }] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: number) => tradesApi.cancelOrder(trade.fragment.id, orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades', trade.fragment.id] });
    },
  });

  const handleExecute = (order: PartialOrder) => {
    const price = prompt(
      `Preço de execução para ${order.quantity_to_sell.toFixed(4)} ${trade.fragment.asset}?`
    );
    if (price) {
      executeMutation.mutate({ orderId: order.id, price: parseFloat(price) });
    }
  };

  const pendingOrders = trade.orders.filter((o) => o.status === 'pending');
  const executedOrders = trade.orders.filter((o) => o.status === 'executed');

  return (
    <div className="orders-tab">
      {/* Pending Orders */}
      <h3>Ordens Pendentes ({pendingOrders.length})</h3>
      {pendingOrders.length === 0 ? (
        <p className="empty-message">Nenhuma ordem pendente</p>
      ) : (
        <div className="orders-list">
          {pendingOrders.map((order) => (
            <div key={order.id} className="order-card pending">
              <div className="order-info">
                <span>Preço alvo: {order.target_price.toFixed(4)}€</span>
                <span>
                  Quantidade: {order.quantity_to_sell.toFixed(4)} ({order.percentage}%)
                </span>
              </div>

              {/* Order Proximity Tracker */}
              <OrderProximityTracker
                order={order}
                current_price={trade.current_price}
                entry_price={trade.fragment.entry_price}
              />

              <div className="order-actions">
                <button onClick={() => handleExecute(order)}>Executar</button>
                <button onClick={() => cancelMutation.mutate(order.id)}>Cancelar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Executed Orders */}
      <h3>Ordens Executadas ({executedOrders.length})</h3>
      {executedOrders.length === 0 ? (
        <p className="empty-message">Nenhuma ordem executada</p>
      ) : (
        <div className="orders-list">
          {executedOrders.map((order) => (
            <div key={order.id} className="order-card executed">
              <div className="order-info">
                <span>Executado: {order.execution_price?.toFixed(4)}€</span>
                <span>Quantidade: {order.execution_quantity?.toFixed(4)}</span>
                <span className={order.pnl_eur! >= 0 ? 'positive' : 'negative'}>
                  PNL: {order.pnl_eur! >= 0 ? '+' : ''}
                  {order.pnl_eur?.toFixed(2)}€
                </span>
              </div>
              <small title={new Date(order.executed_at!).toLocaleString()}>
                {formatRelativeTime(order.executed_at!)}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersTab;
