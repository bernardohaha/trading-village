# UI & UX

A interface principal é a Aldeia (Konoha) com 8 NPCs.

## Princípios Base

### Summary-First Approach
- A vista inicial mostra apenas resumos (cards)
- Cada NPC tem um resumo curto (1-2 linhas)
- Permite drill-down opcional para detalhes
- Nunca mostrar texto longo por defeito

### Fluxo de Interação
O fluxo é sempre: **Resumo → Detalhes → Ação**

### Estética Game-Like
A UI deve parecer um jogo leve, não um terminal financeiro pesado.

---

## Páginas Principais

### 1. Village Page (Homepage)

**Layout:** Grid 4×2 com 8 NPC cards

**Cada card mostra:**
- Avatar do NPC (anime character)
- Nome + Role
- Summary (1-2 linhas)
- Status indicator (green/yellow/red)
- Badge (ex: "2 signals" para Levi/Obito)

**Interação:** Click card → abre modal com detalhes

**Real-time Updates:** Polling a cada 5 segundos (fetch `/api/npcs`)

**Exemplo de Card:**
```
┌────────────────────────┐
│  🧑‍💼 Shikamaru         │
│  Portfolio Manager     │
│                        │
│  Equity €1234         │
│  24h +2.3% (€28) ✅   │
│                        │
│  [View Details]        │
└────────────────────────┘
```

---

### 2. Positions Dashboard

**URL:** `/positions`

**Objetivo:** Dashboard dedicado com todos os position cards (granular tracking).

**Features:**
- **Filtros:** [All] [Levi] [Obito] [Manual] + por status [Open] [Closed] + por symbol
- **Sort:** P&L (asc/desc), Entry Date, Symbol, Trader
- **Total P&L agregado** no topo (visual destacado)
- **Performance breakdown** por trader (win rate, total P&L)

**Position Card Layout:**
```
┌────────────────────────────────────┐
│ 🟢 SUI #42               [Levi]    │
│ Entry: $1.83 × 183 = €100         │
│ Now: $1.95 × 183 = €106.74        │
│ P&L: +€6.74 (+6.74%) ✅           │
│ 3 orders pending                   │
│ [View Details]                     │
└────────────────────────────────────┘
```

**Interação:** Click card → abre modal com:
- Histórico completo da position
- Gráfico do asset com entry price marcado (linha horizontal)
- Lista de ordens associadas (pending/filled/cancelled)
- Interface para criar novas ordens (take profit parcial, stop loss)
- Botão "Close Position" (vende tudo ao mercado)

**Real-time Updates:** Polling a cada 5 segundos (fetch `/api/positions`)

---

### 3. Traders Page

**URL:** `/traders`

**Objetivo:** Página dedicada aos traders (Levi e Obito) com config e performance.

**Layout:** 2 colunas (Levi | Obito)

**Cada coluna mostra:**
- Avatar + Nome
- **Budget Allocation:**
  - Slider: Budget Total (ex: €50)
  - Visual: Budget Used / Budget Available
  - Max Trades Per Day (input)
  - Max Daily Loss (input)
  - Max Position % (slider)
  - Kill-switch: [ON] / [OFF]
- **Performance (Last 7d):**
  - Win Rate (%)
  - Total P&L (€)
  - Gráfico de P&L diário
  - Número de trades
- **Active Positions:** Lista de positions abertas
- **Pending Signals:** Lista de signals aguardando aprovação

**Interação:**
- Ajustar configs → salva via API → reflete imediatamente
- Click signal pending → abre modal de aprovação

---

### 4. NPC Detail Modal

**Trigger:** Click em qualquer NPC card na Village Page

**Conteúdo específico por NPC:**

#### Analyzers (Shikamaru, Itachi, Tanjiro, Eren, Gojo, Jin-Woo)
- **Summary expandido** (3-5 parágrafos)
- **Dados técnicos:**
  - Shikamaru: Tabelas de balances, histórico de trades, gráfico de equity
  - Itachi: Fear & Greed histórico (gráfico), news feed completo
  - Tanjiro: Heatmap de RSI (multi-timeframe), tabela de indicadores
  - Eren/Gojo/Jin-Woo: Gráfico do asset (TradingView widget), indicadores técnicos, news summary
- **Botão "Ask for Details"** (LLM call on-demand para explicação customizada)

#### Traders (Levi, Obito)
- **Performance Metrics:**
  - Win Rate, Profit Factor, Max Drawdown
  - Gráfico de P&L (últimos 7d/30d)
- **Histórico de Signals:**
  - Tabela com últimos 10-20 signals
  - Filtros: [All] [Pending] [Approved] [Rejected]
- **Positions Abertas:** Lista compacta
- **Config:** Redirect para Traders Page

---

### 5. Notification System UI

#### Web Notifications (In-App)

**Componente:** `TradeSignalNotification.tsx`

**Trigger:** WebSocket message quando signal é gerado

**Popup In-App:**
```
┌────────────────────────────────────────┐
│ 🎯 LEVI - SOLUSDT                      │
│                                        │
│ Ação: BUY (Confidence: 78%)           │
│ Entry: €142.30                         │
│ Size: €15.50                           │
│ Stop Loss: €139.45 (-2.0%)            │
│ Take Profit: €143.75 (+1.0%)          │
│                                        │
│ Razões:                                │
│ • RSI_5m oversold (28)                │
│ • Volume spike 1.8x                   │
│ • Price above EMA20                   │
│                                        │
│ [✅ Approve] [❌ Reject] [📊 Details] │
└────────────────────────────────────────┘
```

**Features:**
- Popup aparece no canto inferior direito
- Auto-dismiss após 30 segundos (ou user interage)
- Badge counter no navbar (ex: "2 pending signals")
- Browser notification (se permissão concedida)

**Interação:**
- **Approve:** POST `/api/signals/{id}/approve` → Executa trade → Cria position → Popup "Trade executado ✅"
- **Reject:** POST `/api/signals/{id}/reject` → Signal marcado como rejeitado
- **Details:** Abre modal com gráfico + indicadores + contexto completo

#### Telegram Bot

**Mensagem:**
```
🎯 LEVI - SOLUSDT

Ação: BUY (Confidence: 78%)
Entry: €142.30
Size: €15.50
Stop Loss: €139.45 (-2.0%)
Take Profit: €143.75 (+1.0%)

Razões:
• RSI_5m oversold (28)
• Volume spike 1.8x
• Price above EMA20

[✅ Approve] [❌ Reject] [📊 Details]
```

**Interação:**
- User clica botão inline → Telegram envia callback → Backend processa → Responde no chat
- "Approve" → Executa trade → Responde "✅ Trade executado. Position #42 criada."
- "Reject" → Marca signal como rejeitado → Responde "❌ Signal rejeitado."
- "Details" → Envia imagem do gráfico + link para webapp

---

## Real-time Updates

### Polling (Default)

```typescript
// useNPCData.ts
export function useNPCData() {
  const [npcs, setNpcs] = useState([]);

  useEffect(() => {
    const interval = setInterval(async () => {
      const data = await fetch('/api/npcs').then(r => r.json());
      setNpcs(data);
    }, 5000); // 5 segundos

    return () => clearInterval(interval);
  }, []);

  return npcs;
}
```

**Endpoints com polling:**
- `/api/npcs` (5s)
- `/api/positions` (5s)
- `/api/traders/{id}/performance` (10s)

### WebSocket (Signals & Alerts)

```typescript
// useWebSocket.ts
export function useWebSocket() {
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws');

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === 'signal') {
        showSignalNotification(msg.data);
      }
    };

    return () => ws.close();
  }, []);
}
```

**WebSocket events:**
- `signal` - Novo trade signal gerado
- `position_updated` - Position P&L atualizado (threshold de 5% mudança)
- `order_filled` - Ordem executada com sucesso

---

## Componentes Reutilizáveis

### NPCCard
Props: `{ npc_id, name, role, summary, status, badge }`

### PositionCard
Props: `{ position_id, symbol, entry, current, pnl, orders_count, trader_id }`

### SignalNotification
Props: `{ signal_id, trader_id, symbol, action, confidence, reasons, entry, stop, target }`

### PerformanceChart
Props: `{ data, period, type }`

### TradingViewWidget
Props: `{ symbol, interval }`

---

## Navegação

```
Navbar:
[🏠 Village] [💼 Positions] [🤖 Traders] [⚙️ Settings] [🔔 Notifications (badge)]
```

**Village** → Homepage com 8 NPC cards
**Positions** → Positions Dashboard
**Traders** → Levi & Obito config + performance
**Settings** → Budget allocation, watchlist, API keys
**Notifications** → Histórico de signals pendentes + aprovados/rejeitados

---

## Mobile Considerations

- Responsive grid (4×2 → 2×4 em mobile)
- Swipe gestures para navegação entre NPCs
- Bottom sheet para modals (em vez de popups)
- Notifications via push (se app wrapper)

---

## Design System

**Colors:**
- Green: Bullish / Profit / Active
- Red: Bearish / Loss / Inactive
- Yellow: Neutral / Warning
- Blue: Info / Action

**Typography:**
- Headers: Bold, 18-24px
- Body: Regular, 14-16px
- Cards: Compact, 12-14px

**Spacing:**
- Card padding: 16px
- Grid gap: 16px
- Modal padding: 24px

---

## Notas Finais

- UI carrega instantaneamente (lê `npc_state`)
- Sem cálculos pesados no render
- LLM só é chamado on-demand (botão "Ask for Details")
- Real-time via polling (simples) + WebSocket (events críticos)
- Estética game-like, não terminal financeiro
