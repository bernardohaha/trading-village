/**
 * API Client for Trading Village Backend
 */

import axios from 'axios'
import type { NPCData, PortfolioData } from '../types'

const API_BASE_URL = 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Fetch NPC state by name
 */
export const getNPCState = async (npcName: string): Promise<NPCData> => {
  const response = await apiClient.get(`/api/npcs/${npcName}`)
  return response.data
}

/**
 * Fetch all NPCs state
 */
export const getAllNPCs = async (): Promise<NPCData[]> => {
  const response = await apiClient.get('/api/npcs')
  return response.data
}

/**
 * Fetch portfolio details (Shikamaru)
 */
export const getPortfolio = async (): Promise<PortfolioData> => {
  const response = await apiClient.get('/api/portfolio')
  return response.data
}

/**
 * Health check
 */
export const healthCheck = async () => {
  const response = await apiClient.get('/health')
  return response.data
}

export default apiClient
