# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Trading Village** is a personal cryptocurrency trading dashboard connected to a Binance Spot account. It functions as a **decision support system** (not an autonomous trading bot) with a game-like interface inspired by Konoha village from Naruto.

**Key Characteristics:**
- Read-only integration with Binance Spot API
- SQLite database for instant UI responses
- NPC-based interface where each character represents a specific analysis role
- LLM used for summaries and explanations, not data generation
- User maintains full control - no automatic trade execution

## High-Level Architecture

### Data Flow
1. **Collectors** → Fetch data from Binance (Spot, read-only)
2. **Database** → Store snapshots, orders, trades, prices, indicators
3. **Jobs** → Update metrics and calculate indicators
4. **NPCs** → Generate summaries from processed data
5. **npc_state table** → Store pre-rendered NPC summaries
6. **UI** → Display summaries instantly (no heavy calculations on load)
7. **LLM** → Called only for user-requested details/explanations/suggestions

### Database Architecture (SQLite)

**Core Tables:**
- `account_snapshots` - Historical account state
- `balances_snapshots` - Balance tracking over time
- `orders` - Open and historical orders
- `trades` - Completed trades
- `price_snapshots` - Historical price data
- `indicators` - Technical indicators (RSI, EMAs, etc.)
- `npc_state` - **Central table** with pre-rendered NPC summaries (avoids repeated LLM calls)
- `fear_greed` - Fear & Greed Index tracking
- `news_items` - Macro news and events

**Key Design Decision:** The `npc_state` table is central to performance. It contains ready-to-render summaries, enabling instant UI loading without hitting the LLM on every page load.

## NPC System

The interface is organized around 7 NPCs, each with a specific analytical role:

1. **Shikamaru** - Portfolio/Account Manager
   - Equity, PnL (24h), orders, exposure by asset
   - Example: "Equity $X. 24h +Y%. PnL +$Z. Ordens N."

2. **Itachi** - Macro & News
   - Fear & Greed Index, macro news, risk events
   - Example: "Fear & Greed 62/100. Risco macro médio."

3. **Tanjiro** - General Technical Analysis
   - RSI (multi-timeframe), EMAs (50/200), support/resistance
   - Example: "Mercado range. RSI(1h): BTC 48 | SOL 52 | SUI 55."

4. **Levi** - Scalping Specialist (Spot)
   - Short-term setups, ~€20/day target
   - Example: "Hoje: 2 setups. Alvo +€20. Estado ON."

5. **Sung Jin-Woo** - SUI Specialist
   - Dedicated SUI monitoring and analysis
   - Example: "SUI bullish. Sinal BUY. Conf 72%."

6. **Gojo** - SOL Specialist
   - Dedicated SOL monitoring and analysis
   - Example: "SOL range. Sinal WAIT."

7. **Eren** - BTC Specialist (Market Regime)
   - BTC as regime indicator, risk-on/off, volatility
   - Example: "BTC risk-on. Vol moderada."

## Core Principles & Constraints

### Design Philosophy (from docs/01_VISION.md)
- **Data first, LLM second** - Real data drives decisions, LLM adds context
- **Summaries before details** - Short, scannable information by default
- **User decides always** - Human maintains full control
- **Speed** - Instant card loading, no heavy calculations on page load
- **Lightweight** - Short text, no unnecessary "AI conversation"
- **Auditable** - Every suggestion backed by real data

### LLM Role
The LLM should:
- Summarize information
- Contextualize data
- Suggest scenarios
- Explain the "why" behind observations

The LLM should NOT:
- Invent or fabricate data
- Execute orders directly
- Make irreversible decisions
- Add unnecessary complexity

### Safety Guardrails (from docs/06_RULES_GUARDRAILS.md)
- **Spot trading only** - No futures/margin
- **No automatic execution** - NPCs never execute orders by default
- **User control** - Suggestions are optional, user maintains final control
- **PnL calculated by equity** - Clear 24h tracking
- Future automation (if any) will have strict limits

## UI/UX Patterns (from docs/05_UI_UX.md)

- **Village-based interface** - Game-like experience with clickable NPC cards
- **Summary-first approach** - Never show long text by default
- **Drill-down on demand** - User can click for details, explanations, suggestions
- **Instant loading** - UI reads from `npc_state`, no computation on render

## Development Phases (from docs/07_ROADMAP.md)

1. **Phase 1** - Basic dashboard with NPC cards, Binance integration, database + snapshots
2. **Phase 2** - 24/7 specialists, automatic indicator updates
3. **Phase 3** - Interactive pixel art village with clickable NPCs
4. **Phase 4** - Advanced suggestions, optional semi-automated execution (with strict limits)

## Development Commands

**Status:** Project is currently in the planning/documentation phase. No build, test, or run commands exist yet. Implementation will begin in Phase 1.

## Documentation

Comprehensive project documentation is in `/docs`:
- `00_OVERVIEW.md` - Project overview
- `01_VISION.md` - Philosophy and principles
- `02_NPCS.md` - NPC definitions and roles
- `03_DATA_MODEL.md` - Database structure
- `04_SYSTEM_FLOW.md` - System architecture and data flow
- `05_UI_UX.md` - Interface design principles
- `06_RULES_GUARDRAILS.md` - Safety and operational rules
- `07_ROADMAP.md` - Development phases

**Note:** All documentation is in Portuguese.
