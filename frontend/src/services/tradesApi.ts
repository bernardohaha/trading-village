/**
 * API service for Trade Fragments and Partial Orders
 */

import axios from 'axios';
import type {
  TradeFragmentWithStats,
  CreateTradeRequest,
  CreateOrderRequest,
  ExecuteOrderRequest
} from '../types/trades';

const API_URL = 'http://localhost:8000/api';

export const tradesApi = {
  // Trade Fragments
  listTrades: (status?: 'open' | 'closed') =>
    axios.get<TradeFragmentWithStats[]>(`${API_URL}/trades`, {
      params: { status }
    }),

  getTrade: (id: number) =>
    axios.get<TradeFragmentWithStats>(`${API_URL}/trades/${id}`),

  createTrade: (data: CreateTradeRequest) =>
    axios.post<TradeFragmentWithStats>(`${API_URL}/trades`, data),

  importFromBinance: () =>
    axios.post<{ imported: number }>(`${API_URL}/trades/import`),

  // Partial Orders
  createOrder: (fragmentId: number, data: CreateOrderRequest) =>
    axios.post(`${API_URL}/trades/${fragmentId}/orders`, data),

  executeOrder: (fragmentId: number, orderId: number, data: ExecuteOrderRequest) =>
    axios.patch(`${API_URL}/trades/${fragmentId}/orders/${orderId}`, data),

  cancelOrder: (fragmentId: number, orderId: number) =>
    axios.delete(`${API_URL}/trades/${fragmentId}/orders/${orderId}`),

  // Stats
  getSummaryStats: () =>
    axios.get(`${API_URL}/trades/stats/summary`),

  getDailyStats: () =>
    axios.get(`${API_URL}/trades/stats/daily`)
};
