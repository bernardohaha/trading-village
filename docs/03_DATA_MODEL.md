# Modelo de Dados

Base de dados principal: **SQLite**.

Objetivo:
- respostas instantâneas para a UI
- histórico simples e auditável
- suporte a métricas 24h
- tracking granular de positions

---

## Tabelas Core (Existentes)

### account_snapshots
Snapshots históricos da conta Binance (equity, balances agregados).

### balances_snapshots
Balances por asset ao longo do tempo.

### orders
Ordens abertas e históricas (Binance).

### trades
Trades completados (Binance) + campos adicionais: `trader_id`, `signal_id`, `pnl`.

### price_snapshots
Histórico de preços (snapshots a cada minuto).

### indicators
Indicadores técnicos calculados (RSI, EMAs, volume, support/resistance) para cada asset.

### npc_state
**Tabela central:** Contém summaries prontos a render. Evita chamadas constantes ao LLM. Permite UI rápida e leve.

### fear_greed
Fear & Greed Index histórico (alternative.me API).

### news_items
Notícias crypto (RSS feeds: CryptoPanic, CoinDesk, CoinTelegraph).

---

## Novas Tabelas (Multi-Pipeline System)

### trader_configs
Configuração de budgets e limites por trader.

```sql
CREATE TABLE trader_configs (
    trader_id TEXT PRIMARY KEY,          -- 'levi', 'obito', 'manual'
    name TEXT,
    budget_total REAL,                   -- Budget configurável pelo user
    max_trades_per_day INTEGER,          -- Limite de trades diários
    max_daily_loss REAL,                 -- Stop de perda diária
    max_position_pct REAL,               -- % máximo do budget por trade (ex: 0.5)
    is_active BOOLEAN DEFAULT 1,         -- On/off switch
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### trade_signals
Signals gerados pelos decision engines (Levi, Obito).

```sql
CREATE TABLE trade_signals (
    id TEXT PRIMARY KEY,                 -- 'sig_levi_sol_20260113_001'
    trader_id TEXT,
    symbol TEXT,
    action TEXT,                         -- 'BUY', 'SELL'
    confidence REAL,                     -- Score 0-100
    reasons TEXT,                        -- JSON array de razões
    suggested_size REAL,                 -- Quantidade sugerida (€)
    entry_price REAL,
    stop_loss REAL,
    take_profit REAL,
    timeframe TEXT,                      -- 'scalping', 'swing'
    status TEXT,                         -- 'pending', 'approved', 'rejected', 'filled'
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (trader_id) REFERENCES trader_configs(trader_id)
);
```

### positions
Position cards (granular tracking). Cada compra = posição isolada.

```sql
CREATE TABLE positions (
    id TEXT PRIMARY KEY,                 -- 'pos_levi_sui_001'
    trader_id TEXT,                      -- 'levi', 'obito', 'manual'
    symbol TEXT,
    entry_price REAL,
    quantity REAL,
    invested_amount REAL,                -- Entry price × quantity
    entry_timestamp TIMESTAMP,

    current_price REAL,                  -- Atualizado a cada 30s
    current_value REAL,                  -- Current price × quantity
    pnl REAL,                            -- Current value - invested amount
    pnl_pct REAL,                        -- (PnL / invested amount) × 100

    status TEXT,                         -- 'open', 'partially_closed', 'fully_closed'
    remaining_quantity REAL,             -- Quantidade ainda não vendida

    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    closed_at TIMESTAMP
);
```

### position_orders
Ordens associadas a positions (take profit parcial, stop loss).

```sql
CREATE TABLE position_orders (
    id TEXT PRIMARY KEY,
    position_id TEXT,
    order_type TEXT,                     -- 'take_profit', 'stop_loss', 'trailing_stop'
    trigger_price REAL,
    quantity_pct REAL,                   -- % da position (ex: 0.15 = 15%)
    quantity_absolute REAL,              -- Quantidade absoluta
    status TEXT,                         -- 'pending', 'triggered', 'filled', 'cancelled'
    binance_order_id TEXT,               -- ID da ordem na Binance
    created_at TIMESTAMP,
    FOREIGN KEY (position_id) REFERENCES positions(id)
);
```

### sentiment_summaries
LLM daily summary por asset (resultado do Sentiment Analysis Job).

```sql
CREATE TABLE sentiment_summaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT,
    date DATE,
    sentiment TEXT,                      -- 'bullish', 'bearish', 'neutral'
    score INTEGER,                       -- 0-100
    summary TEXT,                        -- Summary textual gerado pelo LLM
    impact TEXT,                         -- 'low', 'medium', 'high'
    created_at TIMESTAMP,
    UNIQUE(symbol, date)
);
```

### watchlist
Assets monitorizados pelo sistema.

```sql
CREATE TABLE watchlist (
    symbol TEXT PRIMARY KEY,             -- 'BTCUSDT', 'SOLUSDT', 'SUIUSDT'
    is_active BOOLEAN DEFAULT 1,
    priority INTEGER,                    -- Ordem de prioridade
    added_at TIMESTAMP
);
```

---

## Relacionamentos Chave

```
trader_configs (1) ←→ (N) trade_signals
trader_configs (1) ←→ (N) positions

trade_signals (1) ←→ (0..1) trades

positions (1) ←→ (N) position_orders
positions (1) ←→ (N) trades

watchlist (1) ←→ (N) indicators
watchlist (1) ←→ (N) sentiment_summaries
```

---

## Diagrama de Tabelas Core

```
[trader_configs]
      ↓
[trade_signals] → [trades]
      ↓
[positions] → [position_orders]

[watchlist]
      ↓
[indicators]
[sentiment_summaries]

[npc_state] (lê de todas as tabelas acima)
```

---

## Budget Calculation

```
budget_used = Σ(positions WHERE status='open' AND trader_id=X).invested_amount
budget_available = budget_total - budget_used
```

**Validação pré-trade:** `trade_size ≤ budget_available`

---

## Position P&L Update

Job roda a cada 30 segundos:

```python
for position in positions WHERE status='open':
    position.current_price = get_latest_price(position.symbol)
    position.current_value = position.current_price * position.remaining_quantity
    position.pnl = position.current_value - position.invested_amount
    position.pnl_pct = (position.pnl / position.invested_amount) * 100
    position.updated_at = now()
```

---

## NPC State Update

Job roda a cada 5 minutos:

```python
for npc in npcs:
    summary = npc.generate_summary()  # Lê tabelas relevantes
    npc_state.update(npc_id=npc.id, summary=summary, updated_at=now())
```

UI apenas lê `npc_state` → carregamento instantâneo.

---

## Notas de Design

- **SQLite** para simplicidade e velocidade (single-user workload)
- **Granular tracking** via `positions` table (cada compra = position isolada)
- **Budget isolation** via `trader_configs` (hard validation pré-trade)
- **npc_state** como cache de summaries (evita computação no render)
- **sentiment_summaries** como cache diário de LLM calls (1x/dia por asset)

Pode migrar para **PostgreSQL** se escalar para multi-user.
