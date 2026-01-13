# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Trading Village** is a personal cryptocurrency trading dashboard that connects to a Binance Spot account (read-only). It presents trading analysis through 8 NPC characters inspired by anime, organized in a 4-layer architecture: Data Collection → Core Processing → Decision Engines → Presentation.

The system is designed as a **decision-assisted tool** (not a fully autonomous bot) - trades require user approval via Telegram or Web notifications before execution.

## Tech Stack

### Backend
- **FastAPI** (Python 3.10+) with Uvicorn
- **SQLite** database with SQLAlchemy ORM
- **python-binance** for Binance Spot API integration (read-only)
- **APScheduler** for background jobs
- **httpx** for external API calls

### Frontend
- **React 18** with TypeScript
- **Vite** as build tool
- **@tanstack/react-query** for state management
- **Axios** for HTTP client

## Development Commands

### Backend

```bash
cd backend

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize database (create tables)
python scripts/init_db.py

# Run development server (with hot reload)
python -m app.main

# Run as module (alternative)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Backend runs on:** `http://localhost:8000`
**API docs:** `http://localhost:8000/docs` (Swagger UI)

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Preview production build
npm run preview
```

**Frontend runs on:** `http://localhost:5173`

### Database

```bash
cd backend

# Initialize database from scratch
python scripts/init_db.py

# Refresh Shikamaru NPC state (for testing)
python scripts/refresh_shikamaru.py
```

Database file: `backend/trading_village.db` (SQLite)

## Architecture

### 4-Layer System Flow

1. **Layer 1: Data Collection**
   - `BinanceCollector` - Fetches prices, account snapshots, orders, trades (1-5 min intervals)
   - `NewsCollector` - RSS feeds from CryptoPanic, CoinDesk, CoinTelegraph (30 min)
   - `SentimentCollector` - Fear & Greed Index from alternative.me (1 hour)

2. **Layer 2: Core Processing**
   - `TechnicalAnalysisEngine` - Calculates RSI, EMAs, volume analysis, support/resistance (5 min)
   - `SentimentAnalysisJob` - LLM daily summary per asset (1x/day at 09:00 UTC)

3. **Layer 3: Decision Engines**
   - `LeviScalpingEngine` - Generates scalping signals (5m/15m timeframes, every 5 min)
   - `ObitoSwingEngine` - Generates swing signals (1h/4h timeframes, every 15 min)
   - `NPCManager` - Updates all NPC summaries (every 5 min)

4. **Layer 4: Presentation**
   - 8 NPC cards in Village UI (read from cached `npc_state` table)
   - Positions Dashboard with P&L tracking
   - Telegram + Web notifications for trade signals

### Database Schema

**Core tables:**
- `npc_state` - Pre-generated NPC summaries (fast UI rendering)
- `account_snapshots` - Historical Binance account equity
- `balances_snapshots` - Asset balances over time
- `orders` - Open and historical orders
- `trades` - Completed trades with P&L tracking
- `price_snapshots` - Price history (1-minute granularity)
- `indicators` - Technical indicators (RSI, EMAs, support/resistance)
- `fear_greed` - Fear & Greed Index history
- `news_items` - Crypto news from RSS feeds

**Multi-pipeline tables (Phase 2+):**
- `trader_configs` - Budget and limits per trader (Levi, Obito)
- `trade_signals` - Generated signals pending approval
- `positions` - Granular position tracking (each buy = isolated position)
- `position_orders` - Take profit / stop loss orders per position
- `sentiment_summaries` - Daily LLM summaries per asset
- `watchlist` - Assets monitored by the system

### Backend Structure

```
backend/app/
├── main.py              # FastAPI entry point, CORS, routes
├── config.py            # Settings (env vars, paths, Binance keys)
├── database/
│   ├── connection.py    # SQLAlchemy engine and session
│   └── models.py        # SQLAlchemy ORM models
├── collectors/
│   └── binance_collector.py  # Binance API data fetching
├── jobs/                # Background scheduled jobs (APScheduler)
├── api/routes/          # FastAPI route handlers
│   ├── npcs.py         # NPC state endpoints
│   └── portfolio.py    # Portfolio/balance endpoints
└── services/            # Business logic layer
```

### Frontend Structure

```
frontend/src/
├── main.tsx            # Entry point
├── App.tsx             # Root component
├── components/         # React components (NPCs, Dashboard, Modals)
├── services/           # Axios API client
├── types/              # TypeScript interfaces
└── styles/             # CSS files
```

## 8 NPCs (Characters)

### Analyzers (6 NPCs - Information Only)
1. **Shikamaru** - Portfolio Manager (equity, P&L, orders, top holdings)
2. **Itachi** - Macro & News (Fear & Greed, news feeds, global context)
3. **Tanjiro** - Technical Analysis (multi-asset RSI, EMAs, market regime)
4. **Eren** - BTC Specialist (regime indicator, risk-on/risk-off)
5. **Gojo** - SOL Specialist (dedicated SOL analysis + sentiment)
6. **Sung Jin-Woo** - SUI Specialist (dedicated SUI analysis + sentiment)

### Traders (2 NPCs - Semi-Automated Decision Engines)
7. **Levi** - Scalping Trader (5m/15m, 1-2% targets, confidence threshold ≥50%)
8. **Obito** - Swing Trader (1h/4h, 5-10% targets, confidence threshold ≥70%)

**Critical:** Levi and Obito **never execute automatically** by default (Phase 1-2). All trades require explicit user approval via Telegram or Web.

## Key Design Principles

### Budget Isolation
Each trader (Levi, Obito, Manual) has isolated budget configured in `trader_configs`:
```
budget_used = Σ(positions WHERE status='open' AND trader_id=X).invested_amount
budget_available = budget_total - budget_used
```
Pre-trade validation: `trade_size ≤ budget_available`

### Granular Position Tracking
Each BUY order creates a separate `position` card with:
- Isolated P&L tracking (entry price, current price, quantity)
- Updated every 30 seconds
- Partial close support via `position_orders`

### Fast UI Rendering
- `npc_state` table stores pre-generated summaries (updated every 5 min)
- UI reads from cache, no heavy computation on page load
- LLM calls only happen:
  - Daily sentiment analysis job (1x/day per asset)
  - User requests custom explanation
  - User requests detailed analysis

### Confidence Scoring (Rule-Based Phase 1)
**Levi (Scalping):**
- RSI 5m < 30 → +25%
- Volume spike > 1.5x → +20%
- Price > EMA20 → +15%
- Fear & Greed < 40 → +10%
- Threshold: ≥50% to generate signal

**Obito (Swing):**
- RSI 4h < 35 → +30%
- Golden Cross (EMA50 > EMA200) → +25%
- Price near support (±2%) → +15%
- Fear & Greed < 30 → +15%
- Sentiment > 70 → +10%
- Threshold: ≥70% to generate signal

## Signal Lifecycle

1. Engine analyzes market → generates `trade_signals` (status='pending')
2. Notification sent (Telegram + Web)
3. User approves/rejects:
   - **APPROVE** → status='approved' → execute trade → create `position`
   - **REJECT** → status='rejected'
4. Trade executed → status='filled'
5. Position opened → continuous monitoring (P&L updates every 30s)

## Security & Safety

- **CRITICAL:** Always use **read-only** Binance API keys for Phase 1
- Never commit `.env` files with real credentials
- All trading requires explicit user approval (no autonomous execution by default)
- Budget validation happens before signal generation
- Daily loss limits (`max_daily_loss`) per trader
- Position size limits (`max_position_pct`) prevent overexposure

## Configuration

Backend environment variables (`.env`):
```bash
BINANCE_API_KEY=your_read_only_key
BINANCE_API_SECRET=your_read_only_secret
DATABASE_PATH=./trading_village.db
HOST=0.0.0.0
PORT=8000
DEBUG=True
FRONTEND_URL=http://localhost:5173
```

## Common Patterns

### Adding a New NPC Analyzer
1. Define NPC in `docs/02_NPCS.md`
2. Add model to `backend/app/database/models.py` if new data needed
3. Create analyzer class in `backend/app/services/npcs/`
4. Register in `NPCManager.update_all_summaries()`
5. Create React component in `frontend/src/components/npcs/`

### Adding a New Technical Indicator
1. Extend `TechnicalAnalysisEngine` in `backend/app/jobs/technical_analysis.py`
2. Add column to `indicators` table if needed
3. Update relevant NPC analyzers to consume new indicator
4. Update frontend types in `frontend/src/types/`

### Running Background Jobs
Jobs use APScheduler. Key frequencies:
- Prices: 1 minute
- Account snapshots: 5 minutes
- Technical indicators: 5 minutes
- NPC summaries: 5 minutes
- Position P&L updates: 30 seconds
- News: 30 minutes
- Fear & Greed: 1 hour
- Sentiment analysis: Daily at 09:00 UTC

## Documentation

Full documentation in `/docs`:
- `00_OVERVIEW.md` - Project vision and overview
- `01_VISION.md` - Philosophy and design principles
- `02_NPCS.md` - Complete NPC definitions
- `03_DATA_MODEL.md` - Database schema and relationships
- `04_SYSTEM_FLOW.md` - 4-layer architecture flow
- `05_UI_UX.md` - Interface guidelines
- `06_RULES_GUARDRAILS.md` - Security and safety rules

## Project Status

**Current Phase:** Phase 1 (MVP)
- [x] Project setup (backend + frontend)
- [x] Database models (core tables)
- [ ] Binance integration (collectors)
- [ ] First NPC (Shikamaru) implementation
- [ ] Functional dashboard

**Future Phases:**
- Phase 2: 24/7 specialist NPCs (Eren, Gojo, Jin-Woo) + continuous indicators
- Phase 3: Pixel art village interface (Konoha-inspired map, clickable NPCs)
- Phase 4: Advanced LLM analysis + optional semi-automation (with strict guardrails)
