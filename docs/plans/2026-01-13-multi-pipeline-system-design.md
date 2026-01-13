# Trading Village - Multi-Pipeline System Design

**Data:** 2026-01-13
**Versão:** 1.0
**Status:** Aprovado

---

## 1. Visão Geral

O Trading Village é um sistema de suporte à decisão para trading de criptomoedas, organizado em **4 camadas** que transformam dados brutos em insights acionáveis através de uma interface temática baseada em NPCs (personagens de anime).

### Princípios Fundamentais

- **Dados reais primeiro, LLM segundo** - Indicadores técnicos calculados programaticamente, LLM apenas para summaries e contexto
- **User mantém controle total** - Trading semi-automático com aprovação obrigatória (Fase 1-2)
- **Backtesting obrigatório** - Nenhuma estratégia vai para produção sem validação histórica
- **Position tracking granular** - Cada compra é uma posição isolada com ordens associadas
- **Budget isolation** - Hard validation impede ultrapassar limites

---

## 2. Arquitetura em 4 Camadas

```
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 4: PRESENTATION                                            │
│ - 8 NPCs (UI cards + modals)                                    │
│ - Positions Dashboard                                            │
│ - Notifications (Telegram + Web)                                 │
└─────────────────────────────────────────────────────────────────┘
                            ↑
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 3: DECISION ENGINES                                        │
│ - Levi Engine (Scalping - budget configurável)                  │
│ - Obito Engine (Swing - budget configurável)                    │
│ - NPC Analyzers (8 NPCs geram summaries)                        │
└─────────────────────────────────────────────────────────────────┘
                            ↑
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 2: CORE PROCESSING                                         │
│ - Technical Analysis Engine (indicadores para TODAS as moedas)  │
│ - Sentiment Analysis Job (LLM daily summary por asset)          │
└─────────────────────────────────────────────────────────────────┘
                            ↑
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 1: DATA COLLECTION                                         │
│ - Binance Collector (prices, account, orders, trades)          │
│ - News Collector (RSS feeds)                                     │
│ - Sentiment Collector (Fear & Greed Index)                       │
└─────────────────────────────────────────────────────────────────┘
                            ↑
                      [SQLite Database]
```

---

## 3. Layer 1: Data Collection

### 3.1 Binance Collector
**Responsabilidade:** Fetch de dados raw da Binance Spot API (read-only).

**Métodos:**
- `collect_prices(symbols)` - Preços atuais (1 minuto)
- `collect_account_snapshot()` - Balance, equity (5 minutos)
- `collect_open_orders()` - Ordens abertas (5 minutos)
- `collect_recent_trades(symbol, since_hours)` - Trades históricos (on-demand)

**Armazenamento:**
- `price_snapshots` - Histórico de preços
- `account_snapshots` - Snapshots de conta
- `balances_snapshots` - Balances por asset
- `orders` - Ordens abertas e históricas
- `trades` - Trades completados

### 3.2 News Collector
**Responsabilidade:** Fetch de notícias crypto via RSS feeds.

**Fontes:**
- CryptoPanic
- CoinDesk
- CoinTelegraph (opcional)

**Frequência:** 30 minutos

**Filtro:** Keywords por asset (ex: "SUI", "Mysten Labs" para SUIUSDT)

**Armazenamento:** `news_items` table (raw, sem análise ainda)

### 3.3 Sentiment Collector
**Responsabilidade:** Fear & Greed Index global.

**Fonte:** alternative.me/crypto/fear-and-greed-index

**Frequência:** 1 hora

**Armazenamento:** `fear_greed` table

---

## 4. Layer 2: Core Processing

### 4.1 Technical Analysis Engine

**Responsabilidade:** Calcular indicadores técnicos para **TODAS as moedas** na watchlist (~10 assets).

**Frequência:** 5 minutos

**Indicadores Calculados:**

| Indicador | Timeframes | Descrição |
|-----------|-----------|-----------|
| RSI | 5m, 15m, 1h, 4h | Relative Strength Index (período 14) |
| EMA | 20, 50, 200 | Exponential Moving Averages |
| Volume Analysis | 1h | Volume médio, spikes (ratio atual/média) |
| Support/Resistance | 4h | Zonas identificadas por price action |

**Output:** Tabela `indicators` sempre atualizada com dados fresh.

**Exemplo de registo:**
```json
{
  "symbol": "SUIUSDT",
  "timestamp": "2026-01-13T10:05:00Z",
  "rsi_5m": 32,
  "rsi_1h": 45,
  "rsi_4h": 38,
  "ema_20": 1.85,
  "ema_50": 1.90,
  "ema_200": 2.10,
  "volume_avg": 2500000,
  "volume_spike": 1.6,
  "support": 1.75,
  "resistance": 2.00
}
```

### 4.2 Sentiment Analysis Job

**Responsabilidade:** LLM analisa notícias agregadas e gera summary diário por asset.

**Frequência:** 1x por dia (09:00 UTC)

**Processo:**
1. Busca notícias das últimas 24h para cada asset na watchlist
2. LLM call (1x por asset = ~10 calls/dia total)
3. Prompt: "Analisa estas notícias sobre {symbol}: {news}. Resume: sentiment (bullish/bearish/neutral), impacto (low/medium/high), principais eventos."
4. Guarda summary em `sentiment_summaries` table

**Output Exemplo:**
```json
{
  "symbol": "SUIUSDT",
  "date": "2026-01-13",
  "sentiment": "bullish",
  "score": 72,
  "summary": "Lançamento de nova DEX na rede SUI. Partnership com projeto DeFi de alto perfil. Volume crescente nas últimas 48h.",
  "impact": "medium"
}
```

---

## 5. Layer 3: Decision Engines

### 5.1 Levi Engine (Scalping)

**Responsabilidade:** Identificar setups de scalping em timeframes curtos (5m, 15m).

**Frequência:** 5 minutos

**Budget:** Configurável pelo user (exemplo: €50)

**Estratégia (Phase 1 - Rule-Based):**

| Condição | Confidence Gain | Descrição |
|----------|----------------|-----------|
| RSI 5m < 30 | +25% | Oversold em timeframe curto |
| Volume spike > 1.5x | +20% | Volume anormal indica movimento |
| Price > EMA 20 | +15% | Confirmação de tendência |
| Fear & Greed < 40 | +10% | Comprar no medo (contrarian) |

**Threshold:** Só gera signal se confidence ≥ 50%

**Notificação:** Apenas signals com confidence > 70%

**Validações antes de sugerir:**
- Budget disponível suficiente
- Limites diários não atingidos (max trades/dia, max loss/dia)
- Position size não excede 50% do budget total

**Output:** `trade_signals` table (status='pending')

**Exemplo de Signal:**
```json
{
  "id": "sig_levi_sol_20260113_001",
  "trader_id": "levi",
  "symbol": "SOLUSDT",
  "action": "BUY",
  "confidence": 78,
  "reasons": [
    "RSI_5m oversold (28)",
    "Volume spike 1.8x",
    "Price above EMA20"
  ],
  "suggested_size": 15.50,
  "entry_price": 142.30,
  "stop_loss": 139.45,
  "take_profit": 143.75,
  "timeframe": "scalping",
  "status": "pending"
}
```

### 5.2 Obito Engine (Swing)

**Responsabilidade:** Identificar setups de swing trading em timeframes maiores (1h, 4h).

**Frequência:** 15 minutos

**Budget:** Configurável pelo user (exemplo: €100)

**Estratégia (Phase 1 - Rule-Based):**

| Condição | Confidence Gain | Descrição |
|----------|----------------|-----------|
| RSI 4h < 35 | +30% | Oversold em timeframe maior |
| Golden Cross | +25% | EMA50 cruza acima EMA200 |
| Price perto suporte (±2%) | +15% | Potencial bounce |
| Fear & Greed < 30 | +15% | Pânico extremo (oportunidade) |
| Sentiment positivo (>70) | +10% | News bullish confirmam setup |

**Threshold:** Só gera signal se confidence ≥ 70%

**Notificação:** Apenas signals com confidence > 75%

**Diferenças vs Levi:**
- Stops mais largos (5% vs 2%)
- Targets maiores (5-10% vs 1-2%)
- Position size maior (30-50% do budget vs 10-20%)
- Menos frequente (15min vs 5min)

### 5.3 NPC Analyzers (Presentation Layer)

**Responsabilidade:** Cada NPC lê dados processados e gera summary para `npc_state`.

**Frequência:** 5 minutos

**NPCs:**

#### Shikamaru - Portfolio Manager
- **Dados:** `account_snapshots`, `balances`, `trades`, `orders`
- **Summary:** "Equity €1234. 24h +2.3% (€28). Ordens: 3. Top holdings: BTC, SOL, SUI"

#### Itachi - Macro & News
- **Dados:** `fear_greed`, `news_items`
- **Summary:** "Fear & Greed: 62/100. Risco macro médio. 8 notícias hoje."

#### Tanjiro - Technical Analysis Overview
- **Dados:** `indicators` (múltiplos assets)
- **Summary:** "Mercado bullish. RSI(1h): BTC 58 | SOL 52 | SUI 55."

#### Levi - Scalping Trader
- **Dados:** `trader_configs`, `trade_signals`, `trades`, `positions`
- **Summary:** "Budget: €17/€50. Hoje: 3 trades, PnL +€2.45. 2 setups identificados."

#### Obito - Swing Trader
- **Dados:** `trader_configs`, `trade_signals`, `trades`, `positions`
- **Summary:** "Budget: €75/€100. Semana: 2 trades, PnL +€15.00. 1 setup forte (BTC 82%)."

#### Eren - BTC Specialist (Market Regime)
- **Dados:** `indicators` (BTCUSDT)
- **Summary:** "BTC risk-on. Vol moderada. Tendência bullish (EMA50 > EMA200)."

#### Gojo - SOL Specialist
- **Dados:** `indicators` (SOLUSDT), `sentiment_summaries`
- **Summary:** "SOL range. RSI 4h: 45. Sentiment neutral."

#### Sung Jin-Woo - SUI Specialist
- **Dados:** `indicators` (SUIUSDT), `sentiment_summaries`
- **Summary:** "SUI bullish. Sinal BUY. Conf 72%. News: lançamento de DEX."

---

## 6. Budget Management System

### 6.1 Budget Tracking

**Tabela:** `trader_configs`

**Campos:**
- `trader_id` - 'levi', 'obito', 'manual'
- `budget_total` - Configurável pelo user
- `max_trades_per_day` - Limite de trades diários
- `max_daily_loss` - Stop de perda diária (ex: -€10)
- `max_position_pct` - % máximo do budget por trade (ex: 0.5 = 50%)
- `is_active` - On/off switch

**Budget Calculation:**
```
budget_available = budget_total - budget_used

budget_used = Σ(posições abertas)
```

### 6.2 Hard Validation (Pre-Trade)

Antes de sugerir qualquer trade, valida:

1. **Budget disponível** - `trade_size ≤ budget_available`
2. **Limites diários** - `today_trades < max_trades_per_day`
3. **Max loss diário** - `today_pnl > -max_daily_loss`
4. **Position size** - `trade_size ≤ budget_total * max_position_pct`

Se qualquer validação falhar → signal rejeitado automaticamente, não notifica user.

### 6.3 Interface de Configuração

User terá página "Budget Allocation" onde ajusta:
- Budget total por trader (sliders)
- Limites diários
- Ativar/desativar traders
- Ver budget usage em tempo real

---

## 7. Position Management System

### 7.1 Position Cards (Conceito Chave)

**Problema resolvido:** Clareza mental - cada compra é uma "posição isolada" com identidade própria, em vez de agregar tudo ("tens 500 SUI total").

**Exemplo:**
```
User compra 100€ em SUI a $1.83 → 183 SUI

Position Card #42:
- Entry: $1.83 × 183 SUI = €100
- Current: $1.95 × 183 SUI = €106.74
- P&L: +€6.74 (+6.74%)
- Orders associadas:
  • 15% @ $2.00 [Pending]
  • 30% @ $2.20 [Pending]
  • 55% @ $2.50 [Pending]
```

### 7.2 Database Schema

**Tabela:** `positions`

```sql
CREATE TABLE positions (
    id TEXT PRIMARY KEY,
    trader_id TEXT,
    symbol TEXT,
    entry_price REAL,
    quantity REAL,
    invested_amount REAL,
    entry_timestamp TIMESTAMP,

    current_price REAL,
    current_value REAL,
    pnl REAL,
    pnl_pct REAL,

    status TEXT,  -- 'open', 'partially_closed', 'fully_closed'
    remaining_quantity REAL,

    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    closed_at TIMESTAMP
);
```

**Tabela:** `position_orders`

```sql
CREATE TABLE position_orders (
    id TEXT PRIMARY KEY,
    position_id TEXT,
    order_type TEXT,  -- 'take_profit', 'stop_loss', 'trailing_stop'
    trigger_price REAL,
    quantity_pct REAL,
    quantity_absolute REAL,
    status TEXT,  -- 'pending', 'triggered', 'filled', 'cancelled'
    binance_order_id TEXT,
    created_at TIMESTAMP,
    FOREIGN KEY (position_id) REFERENCES positions(id)
);
```

### 7.3 UI - Positions Dashboard

Página dedicada onde user vê **todos os position cards** num dashboard:

**Features:**
- Filtros: [All] [Levi] [Obito] [Manual]
- Sort: P&L, Entry Date, Symbol
- Total P&L agregado
- Performance por trader
- Drill-down: clicar card abre modal com:
  - Histórico completo
  - Gráfico com entry price marcado
  - Interface para criar novas ordens
  - Botão para fechar posição

---

## 8. Notification System

### 8.1 Telegram Bot

**Trigger:** Signal gerado com confidence > threshold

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
- User clica "Approve" → Trade executado via Binance API
- User clica "Reject" → Signal marcado como rejeitado
- User clica "Details" → Abre gráfico + indicadores

### 8.2 Web Notifications

**Método:** WebSocket (real-time) + Browser Notifications

**Componente:** `TradeSignalNotification.tsx`

**Features:**
- Popup in-app quando signal chega
- Browser notification (se permissão concedida)
- Badge counter no navbar
- Histórico de signals pendentes

### 8.3 Signal Lifecycle

```
1. Engine gera signal → DB (status='pending')
2. Notification enviada (Telegram + Web)
3. User aprova/rejeita
   - APPROVE → status='approved' → executa trade → cria position
   - REJECT → status='rejected'
4. Trade executado → status='filled'
5. Position aberta → monitoring até stop/target
```

---

## 9. Backtesting System (Phase 1.5 - CRÍTICO)

**Objetivo:** Validar estratégias com dados históricos **ANTES** de usar dinheiro real.

### 9.1 Processo

1. **Carregar dados históricos** (Binance API ou CSV) - ex: últimos 6 meses
2. **Calcular indicadores** para cada candle histórico
3. **Aplicar estratégia** (ex: Levi rules)
4. **Simular trades** até atingir stop loss ou take profit
5. **Calcular métricas** finais

### 9.2 Métricas Chave

| Métrica | Descrição | Target |
|---------|-----------|--------|
| Win Rate | % de trades lucrativos | >55% |
| Profit Factor | Lucro total / Perda total | >1.5 |
| Max Drawdown | Maior perda consecutiva | <15% |
| Sharpe Ratio | Retorno ajustado ao risco | >1.0 |
| Avg Trade Duration | Tempo médio por trade | - |

### 9.3 Implementação

**Recomendação:** Usar biblioteca **Backtesting.py**

```python
from backtesting import Backtest, Strategy
import pandas as pd

class LeviStrategy(Strategy):
    def init(self):
        self.rsi = self.I(ta.RSI, self.data.Close, 14)
        self.ema20 = self.I(ta.EMA, self.data.Close, 20)

    def next(self):
        # Levi rules
        if (self.rsi < 30 and
            self.data.Close[-1] > self.ema20[-1] and
            not self.position):
            self.buy(size=0.2)  # 20% do capital

        elif self.rsi > 70 and self.position:
            self.position.close()

# Load historical data
data = pd.read_csv('SOLUSDT_5m_6months.csv')

# Run backtest
bt = Backtest(data, LeviStrategy, cash=50, commission=.001)
stats = bt.run()

print(stats)
bt.plot()
```

**Critério de Aprovação:**
- Win Rate > 55%
- Profit Factor > 1.5
- Max Drawdown < 15%

Se estratégia **não passar** → ajustar regras e re-testar. **NÃO** ir para produção.

---

## 10. Frontend Structure

### 10.1 Páginas Principais

```
frontend/src/pages/
├── VillagePage.tsx          # Homepage: 8 NPC cards
├── PositionsPage.tsx        # Dashboard de todas as positions
├── TradersPage.tsx          # Levi & Obito status/config
├── SettingsPage.tsx         # Budget allocation, watchlist
└── NPCDetailPage.tsx        # Modal/página de cada NPC
```

### 10.2 Village Page (Homepage)

**Layout:** Grid 4x2 com 8 NPC cards

**Cada card mostra:**
- Avatar do NPC
- Nome + Role
- Summary (1-2 linhas)
- Status indicator (green/yellow/red)

**Interação:** Click → abre modal com detalhes

### 10.3 Positions Dashboard

**Features:**
- Lista de position cards (grid ou lista)
- Filtros: trader_id, status, symbol
- Sort: P&L, date, symbol
- Total P&L agregado no topo
- Performance breakdown por trader

**Position Card:**
```
┌────────────────────────────────────┐
│ 🟢 SUI #42                         │
│ Entry: $1.83 × 183 = €100         │
│ Now: $1.95 × 183 = €106.74        │
│ P&L: +€6.74 (+6.74%) ✅           │
│ 3 orders pending                   │
│ [View Details]                     │
└────────────────────────────────────┘
```

### 10.4 NPC Detail Modal

**Conteúdo específico por NPC:**

- **Shikamaru:** Tabelas de balances, histórico de trades, gráfico de equity
- **Levi/Obito:** Histórico de signals, performance metrics (win rate, P&L, gráfico), positions abertas
- **Jin-Woo/Gojo/Eren:** Gráfico do asset (TradingView widget), indicadores técnicos, news summary
- **Itachi:** Fear & Greed histórico, news feed
- **Tanjiro:** Multi-asset overview, heatmap de RSI

### 10.5 Real-time Updates

**Método:** Polling a cada 5 segundos (para npc_state) + WebSocket para signals

```typescript
// useNPCData.ts
export function useNPCData() {
  const [npcs, setNpcs] = useState([]);

  useEffect(() => {
    const interval = setInterval(async () => {
      const data = await fetch('/api/npcs').then(r => r.json());
      setNpcs(data);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return npcs;
}
```

---

## 11. API Endpoints

### 11.1 NPCs

```
GET /api/npcs
GET /api/npcs/{npc_id}/details
```

### 11.2 Positions

```
GET /api/positions?trader_id={}&status={}
GET /api/positions/{position_id}
POST /api/positions/{position_id}/orders
DELETE /api/positions/{position_id}/orders/{order_id}
POST /api/positions/{position_id}/close
```

### 11.3 Signals

```
GET /api/signals/pending
POST /api/signals/{signal_id}/approve
POST /api/signals/{signal_id}/reject
```

### 11.4 Traders

```
GET /api/traders
PUT /api/traders/{trader_id}/config
GET /api/traders/{trader_id}/performance?period=7d
```

### 11.5 Market Data

```
GET /api/market/prices
GET /api/market/indicators/{symbol}
GET /api/market/sentiment/{symbol}
```

---

## 12. Database Schema Completo

### 12.1 Tabelas Existentes (da documentação original)

- `account_snapshots`
- `balances_snapshots`
- `orders`
- `trades` (+ novos campos: `trader_id`, `signal_id`, `pnl`)
- `price_snapshots`
- `indicators`
- `npc_state`
- `fear_greed`
- `news_items`

### 12.2 Novas Tabelas

```sql
-- Configuração de traders
CREATE TABLE trader_configs (
    trader_id TEXT PRIMARY KEY,
    name TEXT,
    budget_total REAL,
    max_trades_per_day INTEGER,
    max_daily_loss REAL,
    max_position_pct REAL,
    is_active BOOLEAN DEFAULT 1,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

-- Signals de trading
CREATE TABLE trade_signals (
    id TEXT PRIMARY KEY,
    trader_id TEXT,
    symbol TEXT,
    action TEXT,
    confidence REAL,
    reasons TEXT,
    suggested_size REAL,
    entry_price REAL,
    stop_loss REAL,
    take_profit REAL,
    timeframe TEXT,
    status TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (trader_id) REFERENCES trader_configs(trader_id)
);

-- Positions isoladas
CREATE TABLE positions (
    id TEXT PRIMARY KEY,
    trader_id TEXT,
    symbol TEXT,
    entry_price REAL,
    quantity REAL,
    invested_amount REAL,
    entry_timestamp TIMESTAMP,
    current_price REAL,
    current_value REAL,
    pnl REAL,
    pnl_pct REAL,
    status TEXT,
    remaining_quantity REAL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    closed_at TIMESTAMP
);

-- Ordens associadas a positions
CREATE TABLE position_orders (
    id TEXT PRIMARY KEY,
    position_id TEXT,
    order_type TEXT,
    trigger_price REAL,
    quantity_pct REAL,
    quantity_absolute REAL,
    status TEXT,
    binance_order_id TEXT,
    created_at TIMESTAMP,
    FOREIGN KEY (position_id) REFERENCES positions(id)
);

-- Sentiment summaries (LLM)
CREATE TABLE sentiment_summaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT,
    date DATE,
    sentiment TEXT,
    score INTEGER,
    summary TEXT,
    impact TEXT,
    created_at TIMESTAMP,
    UNIQUE(symbol, date)
);

-- Watchlist
CREATE TABLE watchlist (
    symbol TEXT PRIMARY KEY,
    is_active BOOLEAN DEFAULT 1,
    priority INTEGER,
    added_at TIMESTAMP
);
```

---

## 13. Deployment & Scheduling

### 13.1 Job Scheduler

```python
# backend/app/jobs/scheduler.py

schedule.every(1).minutes.do(BinanceCollector().collect_prices)
schedule.every(5).minutes.do(BinanceCollector().collect_account_snapshot)
schedule.every(30).minutes.do(NewsCollector().collect_crypto_news)
schedule.every(1).hours.do(SentimentCollector().collect_fear_greed_index)

schedule.every(5).minutes.do(TechnicalAnalysisJob().run)
schedule.every(1).days.at("09:00").do(SentimentAnalysisJob().run_daily_summary)

schedule.every(5).minutes.do(LeviScalpingEngine().analyze_signals)
schedule.every(15).minutes.do(ObitoSwingEngine().analyze_signals)

schedule.every(5).minutes.do(NPCManager().update_all_summaries)
schedule.every(30).seconds.do(update_positions_pnl)

schedule.every(1).days.at("02:00").do(backup_database)
```

### 13.2 Process Management (Supervisor)

```ini
[program:trading_village_api]
command=/path/to/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
autostart=true
autorestart=true

[program:trading_village_scheduler]
command=/path/to/venv/bin/python -m app.jobs.scheduler
autostart=true
autorestart=true

[program:telegram_bot]
command=/path/to/venv/bin/python -m app.notifications.telegram_bot
autostart=true
autorestart=true
```

### 13.3 Environment Variables

```bash
BINANCE_API_KEY=your_key
BINANCE_API_SECRET=your_secret
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
DATABASE_PATH=/data/trading_village.db
OPENAI_API_KEY=your_key
LOG_LEVEL=INFO
```

---

## 14. Faseamento de Implementação

### Phase 1: Foundation (Data + UI Básico)
- ✅ Binance Collector
- ✅ Database schema completo
- ✅ Technical Analysis Engine
- ✅ 8 NPC cards (UI estático)
- ✅ Positions Dashboard
- ✅ Manual trading (criar positions manualmente)

### Phase 1.5: Backtesting & Validation (CRÍTICO)
- ⚠️ Implementar backtesting system
- ⚠️ Testar estratégias Levi e Obito com dados históricos
- ⚠️ Ajustar regras até atingir métricas target
- ⚠️ Documentar resultados antes de prosseguir

### Phase 2: Semi-Automatic Trading
- 🔲 Levi Engine (signals com aprovação)
- 🔲 Obito Engine (signals com aprovação)
- 🔲 Telegram Bot (notificações + aprovação)
- 🔲 Web notifications (WebSocket)
- 🔲 Budget Management (hard validation)
- 🔲 Signal lifecycle completo

### Phase 3: Advanced Features
- 🔲 Scoring System (multi-factor analysis)
- 🔲 Advanced indicators (Bollinger Bands, MACD, etc.)
- 🔲 Trailing stops automáticos
- 🔲 Performance analytics dashboard
- 🔲 A/B testing de estratégias

### Phase 4: Automation (Opcional, Futuro)
- 🔲 Modo automático com guardrails restritos
- 🔲 Budget diário para auto-trading
- 🔲 Kill-switch automático (se perda > threshold)
- 🔲 Machine Learning (opcional)

---

## 15. Guardrails & Safety

### 15.1 Budget Isolation
- ✅ Virtual budgets separados por trader
- ✅ Hard validation antes de sugerir trades
- ✅ Impossível ultrapassar budget alocado

### 15.2 Risk Limits
- ✅ Max trades por dia (configurável)
- ✅ Max loss diário (stop automático)
- ✅ Max position size (% do budget)

### 15.3 User Control
- ✅ Aprovação obrigatória (Phase 1-2)
- ✅ Kill-switch per trader (is_active flag)
- ✅ Histórico completo e auditável

### 15.4 Backtesting Obrigatório
- ⚠️ Nenhuma estratégia vai para produção sem validação histórica
- ⚠️ Métricas mínimas obrigatórias (win rate, profit factor, drawdown)

---

## 16. Decisões de Design Chave

### 16.1 Shared Core + NPC-Specific Logic
**Escolhido:** Opção C (Híbrido)

**Razão:** Balance entre reutilização (core calcula indicadores 1x) e especialização (cada NPC/trader tem lógica específica).

### 16.2 Rule-Based → Scoring → ML
**Escolhido:** Progressão incremental

**Razão:** Começar simples (rule-based), validar com backtesting, depois evoluir para scoring se necessário. ML apenas se houver dados suficientes e ganhos comprovados.

### 16.3 Position Cards (Granular Tracking)
**Escolhido:** Cada compra = position isolada

**Razão:** Clareza mental, evita confusão com múltiplas entradas no mesmo asset, permite estratégias diferentes por position (scale out, stops diferentes).

### 16.4 Semi-Automático com Aprovação
**Escolhido:** Phase 1-2 requerem aprovação manual

**Razão:** Alinha com princípio "User decides always". Automação total (Phase 4) é opcional e com guardrails muito restritos.

### 16.5 SQLite Database
**Escolhido:** SQLite como storage principal

**Razão:** Simplicidade, velocidade para workload single-user, histórico auditável, fácil backup. Pode migrar para PostgreSQL se escalar para multi-user.

---

## 17. Próximos Passos (Implementação)

1. **Setup inicial:**
   - Criar estrutura de diretórios completa
   - Configurar environment variables
   - Init database schema (migration script)

2. **Phase 1 - Foundation:**
   - Implementar collectors (Binance, News, Sentiment)
   - Implementar Technical Analysis Engine
   - Criar tabelas e models (SQLAlchemy)
   - Desenvolver frontend básico (Village page + Positions dashboard)

3. **Phase 1.5 - Backtesting:**
   - Integrar Backtesting.py
   - Coletar dados históricos (6 meses)
   - Testar estratégias Levi e Obito
   - Ajustar regras até passar critérios

4. **Phase 2 - Trading Engines:**
   - Implementar Levi e Obito engines
   - Budget management system
   - Telegram bot + Web notifications
   - End-to-end testing em testnet/paper trading

5. **Go Live:**
   - Deploy em VPS
   - Configurar supervisor
   - Monitoring e logs
   - Começar com budgets pequenos (validação real)

---

**Documento aprovado para implementação.**
