# Trading Village - Plano de Implementação Completo
**Versão:** 1.0
**Data:** 2026-01-13
**Status:** Design Aprovado

---

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura do Sistema](#arquitetura-do-sistema)
3. [Stack Tecnológico](#stack-tecnológico)
4. [Database Schema](#database-schema)
5. [Componentes do Sistema](#componentes-do-sistema)
6. [Plano de Implementação por Fases](#plano-de-implementação-por-fases)
7. [Guardrails e Segurança](#guardrails-e-segurança)
8. [Deployment e Manutenção](#deployment-e-manutenção)

---

## Visão Geral

### Objetivo do Projeto

Trading Village é um **sistema de suporte à decisão** (não um bot autónomo) para trading de criptomoedas na Binance Spot. O sistema funciona como uma "aldeia" de NPCs especializados, cada um com um papel específico de análise e sugestão.

**Princípios Fundamentais:**
- **Dados primeiro, LLM depois** - Decisões baseadas em dados reais, LLM apenas contextualiza
- **Controlo humano** - Nenhuma execução automática sem aprovação explícita
- **Velocidade** - UI instantânea, sem cálculos pesados no carregamento
- **Auditabilidade** - Histórico completo de decisões e execuções
- **Simplicidade** - Interface clara, texto curto, foco na informação útil

### Conceitos Chave

**NPCs (Non-Player Characters):**
- Cada NPC representa uma função específica de análise
- 7 NPCs no total: Shikamaru, Itachi, Tanjiro, Levi, Sung Jin-Woo, Gojo, Eren
- NPCs comunicam através de "cards" na UI com resumos curtos (30-50 palavras)
- Expandindo um card, o utilizador acede a detalhes, raciocínio e sugestões

**Perfis de Trading:**
- **Levi (Scalping):** Trading de curto prazo (5m-1h), objetivo +€20/dia
- **Obito (Swing):** Trading de médio prazo (4h-1D), objetivo posições de 3-7 dias
- **Manual:** Reserva de capital para trades manuais do utilizador

**Fluxo de Decisão:**
1. Sistema deteta setup de trading (TA + sentiment)
2. Gera sinal com confidence score e reasoning
3. Envia alerta via Telegram com botões de aprovação
4. Utilizador aprova/rejeita
5. Se aprovado, sistema executa na Binance
6. Regista tudo na base de dados

---

## Arquitetura do Sistema

### Diagrama de Alto Nível

```
┌─────────────────────────────────────────────────────────────────┐
│                         EXTERNAL SERVICES                        │
├─────────────────┬─────────────────┬──────────────────────────────┤
│  Binance API    │  Fear & Greed   │  Telegram Bot API            │
│  (Spot Trading) │  Index API      │  (Alerts & Approvals)        │
└────────┬────────┴────────┬────────┴──────────────┬───────────────┘
         │                 │                       │
         ▼                 ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND (FastAPI)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Collectors  │  │   Services   │  │  Background  │          │
│  │              │  │              │  │    Jobs      │          │
│  │ • Binance    │  │ • TA Engine  │  │              │          │
│  │ • Sentiment  │  │ • Decision   │  │ • Prices     │          │
│  │ • News       │  │ • Execution  │  │ • Portfolio  │          │
│  │              │  │ • NPCs       │  │ • Indicators │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                   │
│         └─────────────────┼─────────────────┘                   │
│                           ▼                                      │
│                  ┌─────────────────┐                            │
│                  │  SQLite DB      │                            │
│                  │  (Local)        │                            │
│                  └─────────────────┘                            │
│                           │                                      │
│                           ▼                                      │
│                  ┌─────────────────┐                            │
│                  │   API Routes    │                            │
│                  │  /api/npcs      │                            │
│                  │  /api/signals   │                            │
│                  │  /api/portfolio │                            │
│                  └────────┬────────┘                            │
└───────────────────────────┼─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              Dashboard (NPC Cards Grid)                 │    │
│  │                                                          │    │
│  │  [Shikamaru]  [Itachi]    [Tanjiro]   [Levi]          │    │
│  │  Portfolio    Macro/News  TA General   Scalping        │    │
│  │                                                          │    │
│  │  [Sung Jin-Woo]  [Gojo]  [Eren]                        │    │
│  │  SUI Specialist  SOL Sp. BTC/Regime                    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                   │
│  Components: NPCCard, SignalsList, PortfolioDetails, ...        │
│  State: React Query (cache, auto-refresh)                       │
└─────────────────────────────────────────────────────────────────┘
```

### Fluxos de Dados Principais

**1. Data Collection Flow (Background Jobs)**
```
APScheduler (30s) → Binance Collector → Raw Data
                                       ↓
                            Database (price_snapshots,
                                     account_snapshots)
                                       ↓
                            TA Engine (pandas-ta)
                                       ↓
                            Database (indicators)
```

**2. NPC State Update Flow**
```
Background Job → Service (e.g., shikamaru_service.py)
                                       ↓
                    Read DB (snapshots, indicators)
                                       ↓
                    Calculate metrics
                                       ↓
                    Generate summary (LLM optional)
                                       ↓
                    Update npc_state table
```

**3. Trading Signal Flow**
```
Decision Engine → Detect Setup (TA + Sentiment)
                                       ↓
                    Check Budget & Guardrails
                                       ↓
                    Create trading_signal (pending)
                                       ↓
                    Telegram Alert → User
                                       ↓
                    User Approval → pending_approval
                                       ↓
                    Execution Service → Binance API
                                       ↓
                    Update execution_history
```

**4. UI Render Flow**
```
Frontend Load → API Request /api/npcs
                                       ↓
                    Backend reads npc_state (pre-rendered)
                                       ↓
                    Return JSON (instant, no heavy calc)
                                       ↓
                    Frontend renders cards
```

---

## Stack Tecnológico

### Backend
- **Framework:** FastAPI (Python 3.11+)
- **Database:** SQLite (local, file-based)
- **ORM:** SQLAlchemy 2.0 (async optional for future)
- **Background Jobs:** APScheduler (in-process scheduler)
- **Binance Integration:** python-binance (ccxt como alternativa)
- **Technical Analysis:** pandas-ta, pandas, numpy
- **LLM Integration:** OpenAI API ou Anthropic Claude (via httpx)
- **Telegram Bot:** python-telegram-bot
- **Async HTTP:** httpx (para APIs externas)

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **State Management:** React Query (TanStack Query)
- **Styling:** CSS Modules ou Tailwind CSS
- **HTTP Client:** Axios ou Fetch API
- **Routing:** React Router (se necessário multi-page)

### DevOps (Futuro)
- **Container:** Docker (opcional, para deployment)
- **Reverse Proxy:** Nginx (se deployment em VPS)
- **Process Manager:** systemd ou supervisor (para jobs)
- **Logging:** Python logging + file rotation

---

## Database Schema

### Tabelas Core (Fase 1-2)

#### `npc_state`
```sql
CREATE TABLE npc_state (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    npc_name TEXT UNIQUE NOT NULL,
    summary TEXT NOT NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data JSON,
    CONSTRAINT unique_npc_name UNIQUE (npc_name)
);
```
**Propósito:** Armazena o estado pré-renderizado de cada NPC para UI instantânea.

#### `account_snapshots`
```sql
CREATE TABLE account_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total_equity_usd REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
**Propósito:** Histórico de equity total da conta para cálculo de PnL 24h.

#### `balances_snapshots`
```sql
CREATE TABLE balances_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    snapshot_id INTEGER NOT NULL,
    asset TEXT NOT NULL,
    free REAL NOT NULL,
    locked REAL NOT NULL,
    usd_value REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (snapshot_id) REFERENCES account_snapshots(id)
);
```
**Propósito:** Breakdown de balances por asset em cada snapshot.

#### `price_snapshots`
```sql
CREATE TABLE price_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT NOT NULL,
    price REAL NOT NULL,
    volume_24h REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_symbol_time (symbol, created_at)
);
```
**Propósito:** Histórico de preços para cálculo de indicadores técnicos.

#### `indicators`
```sql
CREATE TABLE indicators (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT NOT NULL,
    timeframe TEXT NOT NULL,
    indicator_name TEXT NOT NULL,
    value REAL NOT NULL,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_symbol_tf_indicator (symbol, timeframe, indicator_name, created_at)
);
```
**Propósito:** Armazena indicadores técnicos calculados (RSI, EMA, MACD, etc.).

**Indicadores incluídos (Fase 1):**
- **Tendência:** RSI, EMA_50, EMA_200, MACD, MACD_signal, MACD_hist, ADX, BB_upper, BB_middle, BB_lower
- **Momentum:** Stochastic RSI (K, D)
- **Volume:** Volume, OBV, VWAP
- **Suporte/Resistência:** Pivot Points (P, R1, R2, S1, S2), Fibonacci levels

#### `orders`
```sql
CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    symbol TEXT NOT NULL,
    side TEXT NOT NULL,
    order_type TEXT NOT NULL,
    status TEXT NOT NULL,
    price REAL NOT NULL,
    orig_qty REAL NOT NULL,
    executed_qty REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
**Propósito:** Histórico de ordens (open e filled) da Binance.

#### `trades`
```sql
CREATE TABLE trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trade_id INTEGER,
    symbol TEXT NOT NULL,
    side TEXT NOT NULL,
    qty REAL NOT NULL,
    price REAL NOT NULL,
    quote_qty REAL NOT NULL,
    trade_time TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
**Propósito:** Histórico de trades executados nas últimas 24h.

#### `fear_greed`
```sql
CREATE TABLE fear_greed (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    value INTEGER NOT NULL,
    classification TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
**Propósito:** Histórico do Fear & Greed Index (0-100).

#### `news_items`
```sql
CREATE TABLE news_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT,
    source TEXT,
    url TEXT,
    published_at TIMESTAMP,
    sentiment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
**Propósito:** Notícias macro relevantes coletadas de RSS/APIs.

### Tabelas Trading Logic (Fase 3-4)

#### `trading_signals`
```sql
CREATE TABLE trading_signals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile TEXT NOT NULL,
    symbol TEXT NOT NULL,
    side TEXT NOT NULL,
    signal_type TEXT NOT NULL,
    confidence REAL NOT NULL,
    reasoning TEXT,
    entry_price REAL,
    stop_loss REAL,
    take_profit REAL,
    position_size REAL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (profile IN ('scalping', 'swing', 'manual')),
    CHECK (side IN ('BUY', 'SELL')),
    CHECK (status IN ('pending', 'approved', 'rejected', 'executed', 'expired'))
);
```
**Propósito:** Sinais de trading gerados pelo Decision Engine.

#### `pending_approvals`
```sql
CREATE TABLE pending_approvals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    signal_id INTEGER NOT NULL,
    telegram_message_id INTEGER,
    status TEXT DEFAULT 'pending',
    user_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP,
    FOREIGN KEY (signal_id) REFERENCES trading_signals(id),
    CHECK (status IN ('pending', 'approved', 'rejected', 'timeout'))
);
```
**Propósito:** Tracking de aprovações via Telegram.

#### `execution_history`
```sql
CREATE TABLE execution_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    signal_id INTEGER NOT NULL,
    binance_order_id INTEGER,
    symbol TEXT NOT NULL,
    side TEXT NOT NULL,
    executed_qty REAL NOT NULL,
    executed_price REAL NOT NULL,
    commission REAL,
    status TEXT NOT NULL,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (signal_id) REFERENCES trading_signals(id),
    CHECK (status IN ('success', 'failed', 'partial'))
);
```
**Propósito:** Histórico de execuções reais na Binance.

#### `profile_budgets`
```sql
CREATE TABLE profile_budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile TEXT NOT NULL UNIQUE,
    allocated_usd REAL NOT NULL,
    used_usd REAL DEFAULT 0,
    max_position_size_usd REAL NOT NULL,
    max_daily_loss_usd REAL NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (profile IN ('scalping', 'swing', 'manual'))
);
```
**Propósito:** Gestão de budgets por perfil de trading (Guardrail A).

#### `sentiment_snapshots`
```sql
CREATE TABLE sentiment_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT NOT NULL,
    sentiment_score REAL NOT NULL,
    source TEXT NOT NULL,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (sentiment_score BETWEEN -1.0 AND 1.0)
);
```
**Propósito:** Histórico de sentiment analysis (Fear & Greed, social media, news).

---

## Componentes do Sistema

### 1. Collectors (Data Ingestion)

#### `binance_collector.py`
**Responsabilidade:** Interface com Binance Spot API (read + write).

**Métodos:**
```python
class BinanceCollector:
    def fetch_account(self) -> Dict[str, Any]
    def fetch_all_tickers(self) -> List[Dict[str, Any]]
    def fetch_open_orders(self, symbol: Optional[str] = None) -> List[Dict[str, Any]]
    def fetch_recent_trades(self, symbol: str, start_time_ms: int) -> List[Dict[str, Any]]
    def fetch_klines(self, symbol: str, interval: str, limit: int = 100) -> List[List]
    def place_order(self, symbol: str, side: str, order_type: str, quantity: float, price: Optional[float] = None) -> Dict[str, Any]
    def cancel_order(self, symbol: str, order_id: int) -> Dict[str, Any]
```

**Configuração:**
- API Key e Secret via `.env` (read-only inicialmente, write em Fase 4)
- Rate limiting: respeitar limites da Binance (1200 req/min)
- Retry logic: 3 tentativas com exponential backoff

#### `sentiment_collector.py`
**Responsabilidade:** Coletar Fear & Greed Index e sentiment de fontes externas.

**Fontes:**
- Fear & Greed Index: `https://api.alternative.me/fng/`
- (Futuro) Twitter/X API, Reddit API, CoinGecko sentiment

**Métodos:**
```python
class SentimentCollector:
    def fetch_fear_greed(self) -> Dict[str, Any]
    def fetch_news_sentiment(self, symbols: List[str]) -> List[Dict[str, Any]]
```

#### `news_collector.py`
**Responsabilidade:** Coletar notícias macro de RSS feeds ou APIs.

**Fontes:**
- CoinDesk RSS
- Cointelegraph RSS
- (Opcional) NewsAPI

**Métodos:**
```python
class NewsCollector:
    def fetch_latest_news(self, limit: int = 10) -> List[Dict[str, Any]]
```

---

### 2. Services (Business Logic)

#### `ta_engine.py`
**Responsabilidade:** Calcular indicadores técnicos usando pandas-ta.

**Indicadores Implementados:**
```python
class TAEngine:
    def calculate_rsi(self, df: pd.DataFrame, period: int = 14) -> pd.Series
    def calculate_ema(self, df: pd.DataFrame, period: int) -> pd.Series
    def calculate_macd(self, df: pd.DataFrame) -> Tuple[pd.Series, pd.Series, pd.Series]
    def calculate_adx(self, df: pd.DataFrame, period: int = 14) -> pd.Series
    def calculate_bollinger_bands(self, df: pd.DataFrame, period: int = 20, std: float = 2) -> Tuple[pd.Series, pd.Series, pd.Series]
    def calculate_stochastic_rsi(self, df: pd.DataFrame, period: int = 14) -> Tuple[pd.Series, pd.Series]
    def calculate_obv(self, df: pd.DataFrame) -> pd.Series
    def calculate_vwap(self, df: pd.DataFrame) -> pd.Series
    def calculate_pivot_points(self, high: float, low: float, close: float) -> Dict[str, float]
    def calculate_fibonacci_levels(self, high: float, low: float) -> Dict[str, float]
```

**Pipeline:**
1. Fetch klines (OHLCV) via `binance_collector`
2. Convert para pandas DataFrame
3. Calcular todos os indicadores
4. Persistir em `indicators` table
5. Executado por background job a cada 30s

#### `decision_engine.py` (Fase 3)
**Responsabilidade:** Lógica de deteção de setups de trading.

**Estratégias:**
```python
class DecisionEngine:
    def detect_scalping_setup(self, symbol: str) -> Optional[TradingSignal]
    def detect_swing_setup(self, symbol: str) -> Optional[TradingSignal]
    def calculate_position_size(self, symbol: str, profile: str, confidence: float) -> float
    def calculate_stop_loss(self, entry_price: float, side: str, atr: float) -> float
    def calculate_take_profit(self, entry_price: float, side: str, risk_reward: float = 2.0) -> float
```

**Lógica Scalping (Levi):**
- Timeframes: 5m, 15m, 1h
- Condições BUY:
  - Stochastic RSI < 20 (oversold) em 15m
  - RSI(14) entre 30-50 em 1h
  - Preço acima EMA(50) em 1h
  - Volume > média últimas 20 velas
  - MACD histogram positivo em 1h
- Condições SELL: inversas
- Confidence: baseado em quantas condições são satisfeitas (0.0-1.0)

**Lógica Swing (Obito - Fase 6):**
- Timeframes: 4h, 1D
- Estratégias: EMA crossover, breakout de suporte/resistência, divergências RSI

#### `execution_service.py` (Fase 4)
**Responsabilidade:** Executar trades na Binance após aprovação.

**Métodos:**
```python
class ExecutionService:
    def execute_signal(self, signal_id: int) -> ExecutionResult
    def validate_guardrails(self, signal: TradingSignal) -> Tuple[bool, str]
    def update_budget(self, profile: str, amount: float) -> None
    def calculate_order_params(self, signal: TradingSignal) -> Dict[str, Any]
```

**Guardrails Validation:**
- **A:** Budget total (scalping + swing < total_equity * 0.8)
- **B:** Max loss por dia (verifica execution_history últimas 24h)
- **C:** Max posições abertas (conta ordens em `orders` com status='NEW')
- **D:** Min cash reserve (USDT livre > 10% equity)

#### `shikamaru_service.py` (✅ já implementado)
**Responsabilidade:** Calcular métricas de portfolio para Shikamaru.

**Métodos:**
```python
def normalize_balances(account: Dict) -> List[Dict]
def build_price_map(tickers: List[Dict]) -> Dict[str, float]
def calculate_equity_usd(balances: List[Dict], prices: Dict) -> Tuple[float, List[Dict]]
def calculate_pnl_24h(db: Session, equity_usd: float) -> Tuple[float, float]
def update_shikamaru_state(db: Session, equity_usd: float, pnl_percent: float, pnl_usd: float, open_orders: int, trades_24h: int, holdings: List[Dict]) -> None
def persist_snapshots(db: Session, snapshot: AccountSnapshot, holdings: List[Dict]) -> None
```

#### `itachi_service.py` (Fase 2/5)
**Responsabilidade:** Macro & sentiment para Itachi.

**Métodos:**
```python
class ItachiService:
    def get_current_fear_greed(self) -> Dict[str, Any]
    def get_recent_news(self, limit: int = 5) -> List[Dict]
    def calculate_macro_risk(self) -> str  # "baixo", "médio", "alto"
    def update_itachi_state(self, db: Session) -> None
```

**Lógica Macro Risk:**
- Fear & Greed < 25: "Medo extremo - oportunidade?"
- Fear & Greed 25-45: "Prudência recomendada"
- Fear & Greed 45-55: "Neutro"
- Fear & Greed 55-75: "Ganância moderada"
- Fear & Greed > 75: "Ganância extrema - cuidado!"

#### `tanjiro_service.py` (Fase 2)
**Responsabilidade:** Análise técnica geral para Tanjiro.

**Métodos:**
```python
class TanjiroService:
    def get_multi_rsi(self, symbols: List[str], timeframe: str = "1h") -> Dict[str, float]
    def get_ema_status(self, symbols: List[str]) -> Dict[str, str]  # "bullish", "bearish", "neutral"
    def identify_market_regime(self) -> str  # "trending", "ranging", "volatile"
    def update_tanjiro_state(self, db: Session) -> None
```

**Output Exemplo (Card):**
```
"Mercado range. RSI(1h): BTC 48 | SOL 52 | SUI 55. EMAs bullish em 2/3."
```

#### `levi_service.py` (Fase 3)
**Responsabilidade:** Identificar setups de scalping para Levi.

**Métodos:**
```python
class LeviService:
    def scan_scalping_setups(self, symbols: List[str]) -> List[TradingSignal]
    def count_today_setups(self) -> int
    def calculate_today_pnl(self) -> float
    def check_daily_target_reached(self, target: float = 20.0) -> bool
    def update_levi_state(self, db: Session) -> None
```

**Output Exemplo (Card):**
```
"Hoje: 2 setups. PnL +€12. Alvo +€20. Estado ON."
```

#### `sung_jin_woo_service.py` (Fase 5)
**Responsabilidade:** Análise especializada SUI.

**Métodos:**
```python
class SungJinWooService:
    def analyze_sui(self) -> Dict[str, Any]
    def generate_signal(self) -> str  # "BUY", "SELL", "HOLD", "WAIT"
    def calculate_confidence(self) -> float
    def update_sung_jin_woo_state(self, db: Session) -> None
```

#### `gojo_service.py` (Fase 5)
**Responsabilidade:** Análise especializada SOL.

**Métodos:** (similares a `sung_jin_woo_service.py`)

#### `eren_service.py` (Fase 5)
**Responsabilidade:** BTC como indicador de regime de mercado.

**Métodos:**
```python
class ErenService:
    def analyze_btc_regime(self) -> str  # "risk-on", "risk-off", "transition"
    def calculate_volatility(self) -> str  # "baixa", "moderada", "alta"
    def update_eren_state(self, db: Session) -> None
```

**Lógica:**
- BTC acima EMA(200) + ADX > 25 → risk-on
- BTC abaixo EMA(200) + ADX > 25 → risk-off
- ADX < 25 → transition (ranging)

---

### 3. Background Jobs (APScheduler)

#### `jobs/scheduler.py`
**Responsabilidade:** Configurar e executar jobs periódicos.

**Jobs Configurados:**
```python
from apscheduler.schedulers.background import BackgroundScheduler

scheduler = BackgroundScheduler()

# Job 1: Update Prices (every 30s)
scheduler.add_job(
    func=update_prices_job,
    trigger='interval',
    seconds=30,
    id='update_prices',
    replace_existing=True
)

# Job 2: Update Portfolio (every 1min)
scheduler.add_job(
    func=update_portfolio_job,
    trigger='interval',
    minutes=1,
    id='update_portfolio',
    replace_existing=True
)

# Job 3: Calculate Indicators (every 1min)
scheduler.add_job(
    func=calculate_indicators_job,
    trigger='interval',
    minutes=1,
    id='calculate_indicators',
    replace_existing=True
)

# Job 4: Update NPCs (every 2min)
scheduler.add_job(
    func=update_npcs_job,
    trigger='interval',
    minutes=2,
    id='update_npcs',
    replace_existing=True
)

# Job 5: Scan Trading Setups (every 5min) - Fase 3
scheduler.add_job(
    func=scan_trading_setups_job,
    trigger='interval',
    minutes=5,
    id='scan_setups',
    replace_existing=True
)

# Job 6: Update Sentiment (every 10min)
scheduler.add_job(
    func=update_sentiment_job,
    trigger='interval',
    minutes=10,
    id='update_sentiment',
    replace_existing=True
)
```

**Logging:**
- Cada job loga início, fim e erros
- Erros não devem crashar o scheduler (try/except com log)

#### `jobs/price_job.py`
```python
def update_prices_job():
    collector = BinanceCollector()
    tickers = collector.fetch_all_tickers()
    db = SessionLocal()
    try:
        for ticker in tickers:
            if ticker['symbol'] in ['BTCUSDT', 'SOLUSDT', 'SUIUSDT']:  # foco nos 3 principais
                db.add(PriceSnapshot(
                    symbol=ticker['symbol'],
                    price=float(ticker['price']),
                    volume_24h=float(ticker.get('volume', 0))
                ))
        db.commit()
    finally:
        db.close()
```

#### `jobs/portfolio_job.py`
```python
def update_portfolio_job():
    collector = BinanceCollector()
    account = collector.fetch_account()
    # ... (lógica similar a refresh_shikamaru.py)
```

#### `jobs/indicators_job.py`
```python
def calculate_indicators_job():
    collector = BinanceCollector()
    ta_engine = TAEngine()
    symbols = ['BTCUSDT', 'SOLUSDT', 'SUIUSDT']
    timeframes = ['5m', '15m', '1h', '4h', '1d']

    db = SessionLocal()
    try:
        for symbol in symbols:
            for tf in timeframes:
                klines = collector.fetch_klines(symbol, tf, limit=200)
                df = pd.DataFrame(klines, columns=['timestamp', 'open', 'high', 'low', 'close', 'volume', ...])

                # Calcular todos os indicadores
                rsi = ta_engine.calculate_rsi(df)
                ema_50 = ta_engine.calculate_ema(df, 50)
                # ... (todos os outros)

                # Persistir último valor
                db.add(Indicator(
                    symbol=symbol,
                    timeframe=tf,
                    indicator_name='RSI',
                    value=rsi.iloc[-1]
                ))
                # ... (repeat for all indicators)
        db.commit()
    finally:
        db.close()
```

---

### 4. API Routes (FastAPI)

#### `api/routes/npcs.py` (✅ já implementado)
**Endpoints:**
- `GET /api/npcs` - Lista todos os NPCs com seus estados
- `GET /api/npcs/{npc_name}` - Detalhes de um NPC específico

**Response Exemplo:**
```json
{
  "npc_name": "shikamaru",
  "summary": "Equity $1,234. 24h +2.3%. PnL +$28. Ordens 3.",
  "last_updated": "2026-01-13T14:30:00Z",
  "data": {
    "equity_usd": 1234.56,
    "pnl_24h_percent": 2.3,
    "pnl_24h_usd": 28.40,
    "open_orders": 3,
    "trades_24h": 5,
    "top_holdings": [...]
  }
}
```

#### `api/routes/portfolio.py` (✅ já implementado)
**Endpoints:**
- `GET /api/portfolio` - Detalhes completos do portfolio

#### `api/routes/signals.py` (Fase 3)
**Endpoints:**
- `GET /api/signals` - Lista trading signals recentes
- `GET /api/signals/{signal_id}` - Detalhes de um sinal
- `POST /api/signals/{signal_id}/approve` - Aprovar sinal
- `POST /api/signals/{signal_id}/reject` - Rejeitar sinal

#### `api/routes/budgets.py` (Fase 5)
**Endpoints:**
- `GET /api/budgets` - Listar budgets por perfil
- `PUT /api/budgets/{profile}` - Atualizar budget de um perfil

---

### 5. Frontend (React)

#### Componentes Principais

**`Dashboard.tsx`** (✅ já implementado)
- Grid de 7 NPCs cards
- Auto-refresh a cada 60s via React Query

**`NPCCard.tsx`** (✅ já implementado)
- Mostra resumo do NPC
- Expandível para detalhes
- Loading state

**`SignalsList.tsx`** (Fase 3)
- Lista de trading signals pendentes
- Botões de aprovar/rejeitar (se não usar Telegram)

**`PortfolioDetails.tsx`**
- Gráfico de equity 24h (linha)
- Breakdown de holdings (pie chart)
- Lista de ordens abertas

**`BudgetManager.tsx`** (Fase 5)
- Interface para alocar budgets
- Sliders para cada perfil
- Validação de soma = 100%

#### Estado Global (React Query)
```typescript
// Queries
const { data: npcs } = useQuery(['npcs'], fetchNPCs, { refetchInterval: 60000 })
const { data: signals } = useQuery(['signals'], fetchSignals, { refetchInterval: 30000 })
const { data: portfolio } = useQuery(['portfolio'], fetchPortfolio, { refetchInterval: 60000 })

// Mutations
const approveSignal = useMutation(
  (signalId: number) => api.post(`/signals/${signalId}/approve`)
)
```

---

### 6. Telegram Bot (Fase 4)

#### `telegram_bot.py`
**Responsabilidade:** Enviar alertas e receber aprovações.

**Comandos:**
- `/start` - Iniciar bot, registar chat_id
- `/status` - Ver status dos budgets e últimos sinais
- `/pause` - Pausar envio de alertas
- `/resume` - Retomar envio de alertas

**Alertas de Trading Signal:**
```
🚨 NOVO SETUP - SCALPING

Symbol: SUIUSDT
Side: BUY
Entry: $1.2345
Stop Loss: $1.2100
Take Profit: $1.2835
Position Size: 100 USDT
Confidence: 78%

Reasoning:
- Stoch RSI < 20 (oversold)
- RSI(1h) = 42 (neutral-low)
- Preço acima EMA(50)
- Volume 1.5x média

[✅ Executar] [❌ Ignorar]
```

**Callback Handlers:**
```python
async def handle_approve_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    signal_id = int(query.data.split('_')[1])

    # Update pending_approval
    db = SessionLocal()
    approval = db.query(PendingApproval).filter_by(signal_id=signal_id).first()
    approval.status = 'approved'
    approval.responded_at = datetime.utcnow()
    db.commit()

    # Execute trade
    execution_service = ExecutionService()
    result = execution_service.execute_signal(signal_id)

    if result.success:
        await query.answer("✅ Trade executado com sucesso!")
        await query.edit_message_text(f"✅ EXECUTADO\n\n{query.message.text}")
    else:
        await query.answer(f"❌ Erro: {result.error}")
```

---

## Plano de Implementação por Fases

### Fase 1: Foundation (Semana 1-2)

#### Sprint 1.1 - Data Layer (3-4 dias)

**Objetivos:**
- Sistema capaz de coletar e armazenar dados da Binance
- Database com todas as tabelas necessárias
- Background jobs a correr em background

**Tarefas:**
1. **Database Setup**
   - Criar migration script para todas as tabelas (core + trading)
   - Seed inicial: `profile_budgets` com valores default
   - Seed inicial: `npc_state` com 7 NPCs e summaries placeholder

2. **Binance Collector Enhancement**
   - Adicionar método `fetch_klines()`
   - Adicionar retry logic e rate limiting
   - Testes unitários para cada método

3. **Sentiment & News Collectors**
   - Implementar `SentimentCollector.fetch_fear_greed()`
   - Implementar `NewsCollector.fetch_latest_news()`
   - Testes de integração com APIs externas

4. **Background Jobs Setup**
   - Configurar APScheduler em `app/main.py`
   - Implementar `update_prices_job()` (30s)
   - Implementar `update_portfolio_job()` (1min)
   - Implementar `calculate_indicators_job()` (1min)
   - Logging estruturado para cada job

**Entregável:**
- Backend a correr com jobs ativos
- Database populada com prices, snapshots, indicators
- Logs mostram execução dos jobs sem erros

**Validação:**
```bash
# Iniciar backend
python -m app.main

# Verificar logs
tail -f logs/background_jobs.log

# Query DB para verificar dados
sqlite3 trading_village.db "SELECT COUNT(*) FROM price_snapshots;"
sqlite3 trading_village.db "SELECT * FROM indicators ORDER BY created_at DESC LIMIT 10;"
```

---

#### Sprint 1.2 - Processing Layer (3-4 dias)

**Objetivos:**
- Indicadores técnicos calculados automaticamente
- TA Engine robusto e testado
- Sentiment data atualizado

**Tarefas:**
1. **TA Engine Implementation**
   - Implementar todos os 15+ indicadores listados
   - Usar pandas-ta como base
   - Criar função helper `calculate_all_indicators(df, symbol, timeframe)`
   - Unit tests para cada indicador

2. **Indicators Job Enhancement**
   - Otimizar para calcular apenas últimos valores (não recalcular todo histórico)
   - Cache de DataFrames em memória (opcional)
   - Error handling robusto (se Binance API falhar, continuar)

3. **Sentiment Job**
   - Job a cada 10min para fetch Fear & Greed
   - Job a cada 30min para fetch news
   - Persistir em `fear_greed` e `news_items`

4. **Performance Optimization**
   - Profiling dos jobs (identificar bottlenecks)
   - Considerar cálculo paralelo (ThreadPoolExecutor) se necessário

**Entregável:**
- Todos os indicadores a serem calculados e persistidos
- Fear & Greed atualizado a cada 10min
- News items atualizados a cada 30min

**Validação:**
```python
# Script de teste
from app.services.ta_engine import TAEngine
from app.collectors.binance_collector import BinanceCollector
import pandas as pd

collector = BinanceCollector()
ta_engine = TAEngine()

klines = collector.fetch_klines('BTCUSDT', '1h', limit=100)
df = pd.DataFrame(klines, columns=['timestamp', 'open', 'high', 'low', 'close', 'volume', ...])

rsi = ta_engine.calculate_rsi(df)
print(f"RSI atual BTC: {rsi.iloc[-1]}")

macd, signal, hist = ta_engine.calculate_macd(df)
print(f"MACD: {macd.iloc[-1]}, Signal: {signal.iloc[-1]}")
```

---

### Fase 2: Presentation (Semana 3)

#### Sprint 2.1 - UI Básica (2-3 dias)

**Objetivos:**
- Frontend renderiza grid de NPCs
- Cards mostram dados mockados inicialmente
- UI responsiva e polida

**Tarefas:**
1. **Frontend Styling**
   - Criar `styles/npc-card.css` com design final
   - Implementar tema de cores (dark mode opcional)
   - Responsividade mobile (grid 1 coluna em mobile)

2. **Mock Data**
   - Criar `mocks/npc-data.ts` com dados de exemplo
   - Renderizar todos os 7 NPCs com mocks

3. **Loading & Error States**
   - Skeleton loaders para cards
   - Error boundary component
   - Toast notifications (react-hot-toast)

**Entregável:**
- UI funcional com 7 cards
- Mock data renderizado corretamente
- Experiência de utilizador polida

**Validação:**
- Abrir `http://localhost:5173` e ver todos os NPCs
- Clicar num card e ver modal/expand funcionando
- Resize janela e verificar responsividade

---

#### Sprint 2.2 - NPCs Funcionais (3-4 dias)

**Objetivos:**
- Shikamaru e Tanjiro com dados reais
- Outros NPCs com placeholders preparados

**Tarefas:**
1. **Backend - Tanjiro Service**
   - Implementar `TanjiroService` completo
   - Método `update_tanjiro_state()` gera resumo baseado em indicators
   - Job a cada 2min para update

2. **Backend - Itachi Service (básico)**
   - Implementar `ItachiService` básico
   - Lê `fear_greed` e `news_items` mais recentes
   - Gera resumo: "Fear & Greed X/100. Y notícias relevantes."

3. **Backend - API Enhancements**
   - Endpoint `/api/npcs/{npc_name}/details` retorna dados expandidos
   - Response inclui `reasoning` (opcional, para modal)

4. **Frontend - Real Data Integration**
   - Remover mocks
   - Conectar a API real via React Query
   - Implementar auto-refresh (60s)

5. **LLM Integration (Opcional)**
   - Adicionar LLM call em `update_*_state()` para gerar texto do card
   - Prompt: "Resume em 30-50 palavras: [dados]"
   - Fallback: se LLM falhar, usar template estático

**Entregável:**
- Shikamaru, Tanjiro, Itachi funcionais com dados reais
- Outros 4 NPCs mostram "Em breve..." (placeholder)
- UI carrega dados da API sem erros

**Validação:**
```bash
# Terminal 1: Backend
python -m app.main

# Terminal 2: Frontend
cd frontend && npm run dev

# Browser: http://localhost:5173
# Verificar que Shikamaru mostra equity real
# Verificar que Tanjiro mostra RSI real (BTC, SOL, SUI)
# Verificar que Itachi mostra Fear & Greed real
```

---

### Fase 3: Trading Logic (Semana 4-5)

#### Sprint 3.1 - Decision Engine (4-5 dias)

**Objetivos:**
- Sistema deteta setups de scalping automaticamente
- Gera sinais com confidence score
- SEM execução ainda (apenas suggestion)

**Tarefas:**
1. **Decision Engine Implementation**
   - Implementar `DecisionEngine` class
   - Método `detect_scalping_setup(symbol)` com lógica descrita anteriormente
   - Método `calculate_position_size()` baseado em budget e confidence
   - Método `calculate_stop_loss()` usando ATR
   - Método `calculate_take_profit()` com risk/reward 1:2

2. **Guardrails Implementation**
   - Método `validate_guardrails(signal)` verifica A, B, C, D
   - Se falhar qualquer guardrail, sinal não é gerado
   - Logging detalhado de validações

3. **Scan Trading Setups Job**
   - Job a cada 5min
   - Itera sobre ['BTCUSDT', 'SOLUSDT', 'SUIUSDT']
   - Para cada símbolo, chama `detect_scalping_setup()`
   - Se setup detectado, cria `trading_signal` com status='pending'

4. **Testing**
   - Unit tests para cada condição de setup
   - Integration test: simular klines que geram setup válido
   - Verificar que guardrails bloqueiam sinais quando devem

**Entregável:**
- Sistema gera sinais automaticamente
- `trading_signals` table populada com sinais pending
- Logs mostram reasoning de cada sinal gerado

**Validação:**
```sql
-- Verificar sinais gerados
SELECT * FROM trading_signals
WHERE status = 'pending'
ORDER BY created_at DESC
LIMIT 10;

-- Verificar reasoning
SELECT symbol, side, confidence, reasoning
FROM trading_signals
WHERE created_at > datetime('now', '-1 hour');
```

---

#### Sprint 3.2 - Levi UI (2-3 dias)

**Objetivos:**
- Card do Levi mostra setups detectados hoje
- Modal expandido lista sinais com detalhes
- Utilizador visualiza reasoning completo

**Tarefas:**
1. **Backend - Levi Service**
   - Implementar `LeviService`
   - Método `count_today_setups()` conta sinais hoje
   - Método `calculate_today_pnl()` (placeholder por enquanto)
   - Método `update_levi_state()` gera resumo

2. **Backend - Signals API**
   - Endpoint `GET /api/signals?profile=scalping&status=pending`
   - Endpoint `GET /api/signals/{signal_id}`
   - Response inclui todos os campos (entry, SL, TP, reasoning)

3. **Frontend - Levi Card Component**
   - Card mostra: "Hoje: X setups. Alvo +€20. Estado ON/OFF."
   - Estado ON se budget disponível e dentro de limites
   - Estado OFF se daily loss excedido ou budget esgotado

4. **Frontend - Signals Modal**
   - Componente `SignalsModal.tsx`
   - Lista de sinais com cards individuais
   - Cada sinal mostra: symbol, side, entry, SL, TP, confidence, reasoning
   - (Sem botões de execução ainda - apenas visualização)

**Entregável:**
- Levi card funcional com dados reais
- Modal mostra todos os sinais pendentes
- Reasoning completo visível

**Validação:**
- Clicar no Levi, ver modal com lista de setups
- Verificar que confidence score está visível
- Verificar que reasoning faz sentido técnico

---

### Fase 4: Approval & Execution (Semana 6)

#### Sprint 4.1 - Telegram Bot (3-4 dias)

**Objetivos:**
- Bot envia alertas quando novo sinal é gerado
- Botões inline para aprovar/rejeitar
- Callbacks atualizam `pending_approvals`

**Tarefas:**
1. **Bot Setup**
   - Criar bot no BotFather, obter token
   - Adicionar `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` ao `.env`
   - Implementar `telegram_bot.py` com python-telegram-bot

2. **Alert Formatting**
   - Template de mensagem com emoji, dados estruturados
   - Botões inline: `[✅ Executar]` `[❌ Ignorar]`
   - Callback data: `approve_{signal_id}` e `reject_{signal_id}`

3. **Job: Send Telegram Alerts**
   - Job a cada 1min verifica `trading_signals` novos
   - Para cada novo sinal, cria `pending_approval`
   - Envia mensagem via Telegram
   - Armazena `telegram_message_id` em `pending_approvals`

4. **Callback Handlers**
   - Handler para `approve_{signal_id}`
   - Handler para `reject_{signal_id}`
   - Atualiza `pending_approvals.status`
   - Edita mensagem Telegram para mostrar resultado

5. **Commands**
   - `/start` → responde "Bot ativo! Chat ID: {chat_id}"
   - `/status` → mostra budgets, sinais pendentes, último trade
   - `/pause` → para envio de alertas
   - `/resume` → retoma envio de alertas

**Entregável:**
- Bot funcional no Telegram
- Alertas enviados automaticamente
- Aprovação/rejeição funciona e atualiza DB

**Validação:**
- Simular geração de sinal (via script ou manualmente inserir em DB)
- Verificar que mensagem chega no Telegram
- Clicar em ✅ e verificar que `pending_approvals.status` = 'approved'

---

#### Sprint 4.2 - Execution Service (3-4 dias)

**Objetivos:**
- Sistema executa trades na Binance após aprovação
- Guardrails validados antes de cada execução
- Histórico completo em `execution_history`

**Tarefas:**
1. **Execution Service Implementation**
   - Implementar `ExecutionService` class
   - Método `execute_signal(signal_id)`
     1. Load signal from DB
     2. Validate guardrails (last check antes de executar)
     3. Calculate order params (quantity, price)
     4. Place order via `binance_collector.place_order()`
     5. Parse response
     6. Create `execution_history` entry
     7. Update `trading_signals.status` = 'executed'
     8. Update `profile_budgets.used_usd`

2. **Guardrails Final Validation**
   - Re-check all guardrails A, B, C, D imediatamente antes de executar
   - Se qualquer falhar, abortar e marcar sinal como 'rejected'
   - Log razão da rejeição

3. **Error Handling**
   - Binance API pode retornar erros (insufficient balance, invalid quantity, etc.)
   - Capturar todos os erros
   - Salvar em `execution_history.error_message`
   - Notificar utilizador via Telegram

4. **Job: Process Approved Signals**
   - Job a cada 30s verifica `pending_approvals` com status='approved'
   - Para cada aprovado, chama `execution_service.execute_signal()`
   - Envia confirmação via Telegram (sucesso ou erro)

5. **Budget Tracking**
   - Após execução bem-sucedida, atualiza `profile_budgets.used_usd`
   - Se posição for fechada (SELL de um BUY anterior), liberta budget

**Entregável:**
- Sistema executa trades na Binance após aprovação
- Guardrails impedem execuções perigosas
- Histórico completo em DB

**Validação:**
```bash
# 1. Gerar sinal manualmente (via script)
python scripts/generate_test_signal.py --symbol SUIUSDT --side BUY

# 2. Verificar Telegram → deve receber alerta

# 3. Clicar em ✅ Executar

# 4. Verificar Binance → deve ter ordem aberta

# 5. Verificar DB
sqlite3 trading_village.db "SELECT * FROM execution_history ORDER BY created_at DESC LIMIT 1;"

# 6. Verificar budget atualizado
sqlite3 trading_village.db "SELECT * FROM profile_budgets WHERE profile='scalping';"
```

**⚠️ ATENÇÃO:**
- Testar primeiro em Binance Testnet (se disponível)
- Usar quantidades muito pequenas em produção inicial (ex: 10 USDT)
- Verificar API permissions (Spot Trading enabled)

---

### Fase 5: Consolidação (Semana 7)

#### Sprint 5.1 - NPCs Restantes (4-5 dias)

**Objetivos:**
- Todos os 7 NPCs funcionais com dados reais
- Cada NPC com lógica específica implementada

**Tarefas:**
1. **Eren (BTC Specialist)**
   - Service: `ErenService`
   - Lógica: BTC regime (risk-on/off), volatility (ATR ou Bollinger Bands width)
   - Card: "BTC risk-on. Vol moderada."

2. **Gojo (SOL Specialist)**
   - Service: `GojoService`
   - Lógica: análise técnica focada em SOL (RSI, EMAs, suporte/resistência)
   - Card: "SOL range. Sinal WAIT."

3. **Sung Jin-Woo (SUI Specialist)**
   - Service: `SungJinWooService`
   - Lógica: similar a Gojo, mas para SUI
   - Card: "SUI bullish. Sinal BUY. Conf 72%."

4. **Jobs para NPCs Restantes**
   - Adicionar job `update_npcs_job()` que atualiza todos os NPCs a cada 2min
   - Cada service tem método `update_*_state(db)`

5. **Frontend Integration**
   - Adicionar fetch para os 4 NPCs restantes
   - Implementar modals específicos se necessário (ex: Gojo pode mostrar gráfico SOL)

**Entregável:**
- Todos os 7 NPCs funcionais end-to-end
- UI mostra dados reais para todos
- Cada NPC tem reasoning específico

**Validação:**
- Abrir dashboard, verificar que todos os 7 cards mostram dados atualizados
- Expandir cada card, verificar detalhes
- Verificar que updates acontecem a cada 2min

---

#### Sprint 5.2 - Budget Allocation UI (2-3 dias)

**Objetivos:**
- Interface para configurar budgets por perfil
- Dashboard mostra breakdown de cash allocation
- Validação de limites

**Tarefas:**
1. **Backend - Budgets API**
   - `GET /api/budgets` → lista budgets por perfil
   - `PUT /api/budgets/{profile}` → atualiza allocated_usd
   - Validação: soma de todos os budgets < total_equity * 0.8

2. **Frontend - Budget Manager Component**
   - `BudgetManager.tsx` com sliders para cada perfil
   - Mostra: Allocated, Used, Available
   - Validação client-side: soma não pode exceder 80% equity
   - Save button chama API

3. **Frontend - Budget Overview Card**
   - Card adicional no dashboard (opcional) ou secção no header
   - Mostra: Total Equity, Total Allocated, Free Cash
   - Breakdown por perfil (pie chart ou bar chart)

**Entregável:**
- UI funcional para gerir budgets
- Validação impede alocações perigosas
- Breakdown visual de cash allocation

**Validação:**
- Alocar 500 USDT para scalping, 300 USDT para swing
- Verificar que soma < 80% equity
- Tentar alocar mais que 80% → deve dar erro
- Verificar que DB é atualizado corretamente

---

### Fases Futuras (Pós-MVP)

#### Fase 6: Swing Trading (Obito Decision Engine)
**Timing:** Semana 8-9
**Objetivos:**
- Implementar lógica de swing trading (timeframes 4h, 1D)
- Obito NPC funcional
- Decision Engine para setups swing

**Estratégias Swing:**
- EMA crossover (50/200)
- Breakout de suporte/resistência
- Divergências RSI
- Fibonacci retracements

---

#### Fase 7: Conditional Automation
**Timing:** Semana 10
**Objetivos:**
- Auto-execute trades com confidence > threshold (ex: 85%)
- User define threshold por perfil
- Ainda com notificação Telegram (post-execution)

**Guardrails Adicionais:**
- Max auto-execute por dia (ex: 3 trades)
- Disable auto-execute em modo "pause"

---

#### Fase 8: WebSocket Real-Time Prices
**Timing:** Semana 11
**Objetivos:**
- Substituir polling de preços por WebSocket
- UI atualiza em tempo real (sem refresh manual)
- Menos carga na API Binance

**Implementação:**
- Backend: Binance WebSocket client (python-binance suporta)
- Frontend: WebSocket connection ou Server-Sent Events

---

#### Fase 9: Advanced TA & ML
**Timing:** Semana 12+
**Objetivos:**
- Support/Resistance zones automáticas (algoritmo de clustering)
- Volume Profile
- Order Flow Imbalance
- (Opcional) ML model para confidence score refinement

---

## Guardrails e Segurança

### Guardrails de Execução

**A - Budget Total:**
```python
def validate_budget_total(db: Session) -> bool:
    total_equity = get_latest_equity(db)
    budgets = db.query(ProfileBudget).all()
    total_allocated = sum(b.allocated_usd for b in budgets)
    return total_allocated <= total_equity * 0.8
```

**B - Max Daily Loss:**
```python
def validate_daily_loss(db: Session, profile: str, max_loss_usd: float) -> bool:
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0)
    executions = db.query(ExecutionHistory).filter(
        ExecutionHistory.created_at >= today_start,
        ExecutionHistory.signal_id.in_(
            db.query(TradingSignal.id).filter(TradingSignal.profile == profile)
        )
    ).all()

    total_loss = sum(
        (e.executed_price - signal.entry_price) * e.executed_qty
        for e in executions
        if e.status == 'success'
    )
    return total_loss > -max_loss_usd
```

**C - Max Open Positions:**
```python
def validate_max_positions(db: Session, max_positions: int = 5) -> bool:
    open_orders = db.query(Order).filter(Order.status == 'NEW').count()
    return open_orders < max_positions
```

**D - Min Cash Reserve:**
```python
def validate_cash_reserve(db: Session) -> bool:
    account = binance_collector.fetch_account()
    usdt_balance = next(b['free'] for b in account['balances'] if b['asset'] == 'USDT')
    total_equity = get_latest_equity(db)
    return usdt_balance >= total_equity * 0.1
```

### Segurança das API Keys

**Configuração:**
```bash
# .env file (NUNCA commitar!)
BINANCE_API_KEY=your_key_here
BINANCE_API_SECRET=your_secret_here
TELEGRAM_BOT_TOKEN=your_token_here
TELEGRAM_CHAT_ID=your_chat_id_here

# Permissions recomendadas (Binance)
# ✅ Enable Reading
# ✅ Enable Spot & Margin Trading
# ❌ Enable Withdrawals (NUNCA!)
# ❌ Enable Futures (se não usar)
# IP Whitelist: adicionar IP do servidor (se possível)
```

**Code Security:**
```python
# NUNCA logar API keys
logger.info(f"Binance API key: {settings.binance_api_key[:8]}...")  # OK

# NUNCA retornar na API
@app.get("/config")
def get_config():
    return {"frontend_url": settings.frontend_url}  # OK
    # return {"api_key": settings.binance_api_key}  # ❌ NUNCA!
```

### Rate Limiting

**Binance Limits:**
- 1200 requests/minute (weight-based)
- Usar headers `X-MBX-USED-WEIGHT-1M` para monitorar
- Implementar backoff se próximo do limite

```python
class BinanceCollector:
    def __init__(self):
        self.client = Client(...)
        self.request_count = 0
        self.last_reset = time.time()

    def _check_rate_limit(self):
        if time.time() - self.last_reset > 60:
            self.request_count = 0
            self.last_reset = time.time()

        if self.request_count > 1000:  # safety margin
            time.sleep(60 - (time.time() - self.last_reset))
```

---

## Deployment e Manutenção

### Deployment Local (Desenvolvimento)

**Backend:**
```bash
cd backend
source venv/bin/activate  # ou venv\Scripts\activate no Windows
python -m app.main
```

**Frontend:**
```bash
cd frontend
npm run dev
```

**Database:**
```bash
python scripts/init_db.py
```

### Deployment Produção (VPS)

**Stack:**
- Ubuntu 22.04 LTS
- Python 3.11+ via pyenv
- Node.js 18+ via nvm
- Nginx como reverse proxy
- systemd para gerenciar processos

**Setup:**
```bash
# 1. Clonar repo
git clone <repo_url> /opt/trading-village
cd /opt/trading-village

# 2. Backend setup
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Editar .env com keys reais

# 3. Frontend build
cd ../frontend
npm install
npm run build
# Build gera dist/ folder

# 4. Nginx config
sudo nano /etc/nginx/sites-available/trading-village

# Config:
server {
    listen 80;
    server_name your_domain.com;

    # Frontend (static files)
    location / {
        root /opt/trading-village/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

sudo ln -s /etc/nginx/sites-available/trading-village /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 5. systemd service para backend
sudo nano /etc/systemd/system/trading-village.service

# Config:
[Unit]
Description=Trading Village Backend
After=network.target

[Service]
Type=simple
User=your_user
WorkingDirectory=/opt/trading-village/backend
ExecStart=/opt/trading-village/backend/venv/bin/python -m app.main
Restart=always

[Install]
WantedBy=multi-user.target

sudo systemctl enable trading-village
sudo systemctl start trading-village
```

### Logs e Monitoring

**Logging Setup:**
```python
# app/config.py
import logging
from logging.handlers import RotatingFileHandler

def setup_logging():
    logger = logging.getLogger("trading_village")
    logger.setLevel(logging.INFO)

    handler = RotatingFileHandler(
        "logs/app.log",
        maxBytes=10*1024*1024,  # 10MB
        backupCount=5
    )
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    handler.setFormatter(formatter)
    logger.addHandler(handler)

    return logger

logger = setup_logging()
```

**Monitoring Checklist:**
- Logs diários em `logs/app.log`
- Alertas Telegram se jobs falharem (opcional)
- Monitorar uso de espaço em disco (DB cresce com histórico)
- Backup diário do SQLite DB

**Backup Script:**
```bash
#!/bin/bash
# backup_db.sh
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
cp /opt/trading-village/backend/trading_village.db \
   /opt/backups/trading_village_$TIMESTAMP.db

# Manter apenas últimos 30 dias
find /opt/backups -name "trading_village_*.db" -mtime +30 -delete
```

**Crontab:**
```cron
# Backup diário às 3am
0 3 * * * /opt/scripts/backup_db.sh
```

### Manutenção

**Database Cleanup:**
```sql
-- Limpar dados antigos (> 90 dias)
DELETE FROM price_snapshots WHERE created_at < datetime('now', '-90 days');
DELETE FROM indicators WHERE created_at < datetime('now', '-90 days');
DELETE FROM account_snapshots WHERE created_at < datetime('now', '-90 days');

-- Vacuum para recuperar espaço
VACUUM;
```

**Update Dependencies:**
```bash
# Backend
cd backend
source venv/bin/activate
pip list --outdated
pip install --upgrade <package>

# Frontend
cd frontend
npm outdated
npm update
```

---

## Riscos e Mitigações

### Riscos Técnicos

**1. Binance API Downtime**
- **Risco:** API indisponível, jobs falham
- **Mitigação:** Retry logic, fallback para dados cached, alertas

**2. Rate Limiting**
- **Risco:** Exceder limites, account banned
- **Mitigação:** Rate limiter robusto, monitorar headers, backoff

**3. Database Corruption**
- **Risco:** SQLite corromper (raro mas possível)
- **Mitigação:** Backups diários, usar WAL mode, validação periódica

**4. LLM API Costs**
- **Risco:** Custos elevados se muitas calls
- **Mitigação:** Cache de summaries, atualizar apenas quando necessário

### Riscos de Trading

**1. Falsos Sinais (False Positives)**
- **Risco:** Sistema gera setups que não resultam em lucro
- **Mitigação:** Backtesting, confidence threshold, approval humana obrigatória (Fase 1-6)

**2. Slippage**
- **Risco:** Preço de execução diferente do esperado
- **Mitigação:** Usar LIMIT orders (não MARKET), validar preço antes de executar

**3. Budget Overallocation**
- **Risco:** Múltiplos sinais executados simultaneamente, excedem budget
- **Mitigação:** Guardrails rigorosos, locks em execução, validação pre-execution

**4. Black Swan Events**
- **Risco:** Crash de mercado súbito, stop losses não executam
- **Mitigação:** Min cash reserve (Guardrail D), max position size, diversificação

---

## Métricas de Sucesso

### KPIs Técnicos (Sistema)
- **Uptime:** > 99% (jobs a correr sem falhas)
- **API Response Time:** < 200ms (p95)
- **Job Execution Time:** < 30s por job
- **Data Freshness:** Prices < 1min old, Indicators < 2min old

### KPIs de Trading (Performance)
- **Win Rate:** > 55% (scalping), > 60% (swing)
- **Profit Factor:** > 1.5 (gross profit / gross loss)
- **Max Drawdown:** < 10% do budget alocado
- **Sharpe Ratio:** > 1.0 (se dados suficientes)

### KPIs de Utilizador (Experiência)
- **UI Load Time:** < 2s (first paint)
- **Card Refresh:** < 1s (após API call)
- **Alert Latency:** < 30s (entre sinal gerado e Telegram alert)
- **User Approval Rate:** > 70% (sinais aprovados / sinais gerados)

---

## Conclusão

Este plano cobre a implementação completa do **Trading Village MVP** em 7 semanas, com fases futuras claramente delineadas. O sistema é modular, seguro e centrado no controlo humano.

**Próximos Passos Imediatos:**
1. Commit deste documento em `docs/plans/`
2. Criar branch de desenvolvimento: `git checkout -b phase-1-foundation`
3. Começar Sprint 1.1 - Data Layer
4. Daily standups para tracking de progresso
5. Code reviews antes de merge em main

**Contactos e Suporte:**
- GitHub Issues para bugs e features
- Documentação técnica em `/docs`
- Logs em `backend/logs/`

---

**Documento criado por:** Claude Code
**Última atualização:** 2026-01-13
**Versão:** 1.0
