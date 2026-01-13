# Fluxo do Sistema

O Trading Village está organizado em **4 camadas** que transformam dados brutos em insights acionáveis.

---

## Arquitetura em 4 Camadas

```
┌─────────────────────────────────────────────────────────────┐
│ LAYER 4: PRESENTATION                                        │
│ - 8 NPCs (UI cards + modals)                                │
│ - Positions Dashboard                                        │
│ - Notifications (Telegram + Web)                            │
└─────────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────────┐
│ LAYER 3: DECISION ENGINES                                    │
│ - Levi Engine (Scalping)                                    │
│ - Obito Engine (Swing)                                      │
│ - NPC Analyzers (8 NPCs geram summaries)                   │
└─────────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────────┐
│ LAYER 2: CORE PROCESSING                                     │
│ - Technical Analysis Engine (indicadores)                   │
│ - Sentiment Analysis Job (LLM daily summary)                │
└─────────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────────┐
│ LAYER 1: DATA COLLECTION                                     │
│ - Binance Collector (prices, account, orders, trades)      │
│ - News Collector (RSS feeds)                                │
│ - Sentiment Collector (Fear & Greed Index)                  │
└─────────────────────────────────────────────────────────────┘
                          ↑
                    [SQLite Database]
```

---

## Layer 1: Data Collection

### Binance Collector
**Responsabilidade:** Fetch de dados raw da Binance Spot API (read-only).

**Jobs:**
- `collect_prices()` - Preços atuais (1 minuto)
- `collect_account_snapshot()` - Balance, equity (5 minutos)
- `collect_open_orders()` - Ordens abertas (5 minutos)
- `collect_recent_trades()` - Trades históricos (on-demand)

**Armazenamento:**
- `price_snapshots`
- `account_snapshots`
- `balances_snapshots`
- `orders`
- `trades`

### News Collector
**Responsabilidade:** Fetch de notícias crypto via RSS feeds.

**Fontes:** CryptoPanic, CoinDesk, CoinTelegraph

**Frequência:** 30 minutos

**Armazenamento:** `news_items`

### Sentiment Collector
**Responsabilidade:** Fear & Greed Index global.

**Fonte:** alternative.me/crypto/fear-and-greed-index

**Frequência:** 1 hora

**Armazenamento:** `fear_greed`

---

## Layer 2: Core Processing

### Technical Analysis Engine
**Responsabilidade:** Calcular indicadores técnicos para **todas as moedas** na watchlist.

**Frequência:** 5 minutos

**Indicadores:**
- RSI (5m, 15m, 1h, 4h)
- EMAs (20, 50, 200)
- Volume Analysis (spikes)
- Support/Resistance zones

**Armazenamento:** `indicators`

### Sentiment Analysis Job
**Responsabilidade:** LLM analisa notícias agregadas e gera summary diário por asset.

**Frequência:** 1x por dia (09:00 UTC)

**Processo:**
1. Busca notícias das últimas 24h para cada asset
2. LLM call (1x por asset)
3. Gera summary: sentiment (bullish/bearish/neutral), score, impacto

**Armazenamento:** `sentiment_summaries`

---

## Layer 3: Decision Engines

### Levi Engine (Scalping)
**Responsabilidade:** Identificar setups de scalping em timeframes curtos (5m, 15m).

**Frequência:** 5 minutos

**Estratégia:** Rule-based com confidence scoring
- RSI < 30 → +25%
- Volume spike > 1.5x → +20%
- Price > EMA20 → +15%
- Fear & Greed < 40 → +10%

**Threshold:** Só gera signal se confidence ≥ 50%

**Validações pré-signal:**
- Budget disponível suficiente
- Limites diários não atingidos
- Position size não excede 50% do budget total

**Output:** `trade_signals` (status='pending')

### Obito Engine (Swing)
**Responsabilidade:** Identificar setups de swing trading em timeframes maiores (1h, 4h).

**Frequência:** 15 minutos

**Estratégia:** Rule-based com confidence scoring
- RSI 4h < 35 → +30%
- Golden Cross (EMA50 > EMA200) → +25%
- Price perto suporte → +15%
- Fear & Greed < 30 → +15%
- Sentiment positivo → +10%

**Threshold:** Só gera signal se confidence ≥ 70%

**Diferenças vs Levi:** Stops mais largos, targets maiores, position size maior, menos frequente.

### NPC Analyzers
**Responsabilidade:** Cada NPC lê dados processados e gera summary para `npc_state`.

**Frequência:** 5 minutos

**NPCs:**
- **Shikamaru** - Portfolio (account_snapshots, balances, trades, orders)
- **Itachi** - Macro (fear_greed, news_items)
- **Tanjiro** - Technical Overview (indicators multi-asset)
- **Levi** - Scalping Trader (trader_configs, trade_signals, positions)
- **Obito** - Swing Trader (trader_configs, trade_signals, positions)
- **Eren** - BTC Specialist (indicators BTCUSDT)
- **Gojo** - SOL Specialist (indicators SOLUSDT, sentiment_summaries)
- **Jin-Woo** - SUI Specialist (indicators SUIUSDT, sentiment_summaries)

**Armazenamento:** `npc_state` (summaries prontos a render)

---

## Layer 4: Presentation

### 8 NPC Cards (Village Page)
UI lê `npc_state` e renderiza cards instantaneamente. Sem cálculos pesados, sem LLM calls no carregamento.

**Interação:** Click → abre modal com detalhes

### Positions Dashboard
Dashboard dedicado com position cards, filtros (trader, status, symbol), sorting (P&L, date), total P&L agregado.

**Interação:** Click card → abre modal com histórico, gráfico, interface para criar ordens

### Notifications
- **Telegram Bot:** Mensagem com signal details + botões [Approve] [Reject] [Details]
- **Web Notifications:** Popup in-app + browser notification + badge counter

---

## Signal Lifecycle

1. **Engine gera signal** → DB (status='pending')
2. **Notification enviada** (Telegram + Web)
3. **User aprova/rejeita:**
   - APPROVE → status='approved' → executa trade → cria position
   - REJECT → status='rejected'
4. **Trade executado** → status='filled'
5. **Position aberta** → monitoring até stop/target

---

## Job Scheduling

```python
# Frequências dos jobs principais

# Layer 1: Data Collection
schedule.every(1).minutes.do(BinanceCollector.collect_prices)
schedule.every(5).minutes.do(BinanceCollector.collect_account_snapshot)
schedule.every(30).minutes.do(NewsCollector.collect_crypto_news)
schedule.every(1).hours.do(SentimentCollector.collect_fear_greed_index)

# Layer 2: Core Processing
schedule.every(5).minutes.do(TechnicalAnalysisEngine.run)
schedule.every(1).days.at("09:00").do(SentimentAnalysisJob.run_daily_summary)

# Layer 3: Decision Engines
schedule.every(5).minutes.do(LeviScalpingEngine.analyze_signals)
schedule.every(15).minutes.do(ObitoSwingEngine.analyze_signals)
schedule.every(5).minutes.do(NPCManager.update_all_summaries)

# Maintenance
schedule.every(30).seconds.do(update_positions_pnl)
schedule.every(1).days.at("02:00").do(backup_database)
```

---

## Fluxo Resumido

1. **Collectors** obtêm dados da Binance (Spot, read-only)
2. **Dados** são guardados na base de dados
3. **Jobs** calculam indicadores técnicos e sentiment
4. **Decision Engines** geram signals e summaries
5. **Summaries** são guardados em `npc_state`
6. **UI** apenas lê `npc_state` (instant loading)
7. **LLM** só é chamado quando:
   - User pede detalhe extra
   - User pede explicação
   - User pede sugestão customizada
   - Sentiment Analysis Job (1x/dia)
