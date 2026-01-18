import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import NPCCard from './NPCCard'
import { getNPCState, getPortfolio } from '../services/api'

/**
 * Dashboard Component - Main layout with all NPC cards
 */
function Dashboard() {
  const navigate = useNavigate()
  const [isShikamaruOpen, setIsShikamaruOpen] = useState(false)
  const [isTanjiroOpen, setIsTanjiroOpen] = useState(false)

  // Fetch Shikamaru's data (first NPC to implement)
  const { data: shikamaru, isLoading: shikLoading } = useQuery({
    queryKey: ['npc', 'shikamaru'],
    queryFn: () => getNPCState('shikamaru'),
    refetchInterval: 60000, // Refresh every 1 minute
  })

  // Fetch Tanjiro's data (Market Health Dashboard)
  const { data: tanjiro, isLoading: tanjiroLoading } = useQuery({
    queryKey: ['npc', 'tanjiro'],
    queryFn: () => getNPCState('tanjiro'),
    refetchInterval: 60000, // Refresh every 1 minute
  })

  // Fetch Sasuke's data (Order Manager)
  const { data: sasuke, isLoading: sasukeLoading } = useQuery({
    queryKey: ['npc', 'sasuke'],
    queryFn: () => getNPCState('sasuke'),
    refetchInterval: 60000, // Refresh every 1 minute
  })

  const { data: portfolio } = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => getPortfolio(),
    refetchInterval: 60000,
  })

  // NPC definitions based on docs/02_NPCS.md
  const npcs = [
    {
      name: 'Shikamaru',
      role: 'Portfolio Manager',
      data: shikamaru,
      isLoading: shikLoading,
      details: portfolio,
      isExpanded: isShikamaruOpen,
      onToggle: () => setIsShikamaruOpen((prev) => !prev),
    },
    {
      name: 'Itachi',
      role: 'Macro & News',
    },
    {
      name: 'Tanjiro',
      role: 'Technical Analysis',
      data: tanjiro,
      isLoading: tanjiroLoading,
      details: tanjiro?.data,
      isExpanded: isTanjiroOpen,
      onToggle: () => setIsTanjiroOpen((prev) => !prev),
    },
    {
      name: 'Sasuke',
      role: 'Order Manager',
      data: sasuke,
      isLoading: sasukeLoading,
      details: sasuke?.data,
      onClick: () => navigate('/trades'),
    },
    {
      name: 'Levi',
      role: 'Scalping Specialist',
    },
    {
      name: 'Sung Jin-Woo',
      role: 'SUI Specialist',
    },
    {
      name: 'Gojo',
      role: 'SOL Specialist',
    },
    {
      name: 'Eren',
      role: 'BTC Specialist',
    },
  ]

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {npcs.map((npc) => (
          <NPCCard
            key={npc.name}
            name={npc.name}
            role={npc.role}
            data={npc.data}
            details={npc.details}
            isLoading={npc.isLoading}
            isExpanded={npc.isExpanded}
            onToggle={npc.onToggle}
            onClick={npc.onClick}
          />
        ))}
      </div>
    </div>
  )
}

export default Dashboard
