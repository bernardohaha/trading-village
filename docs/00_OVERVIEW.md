# Trading Village — Overview

O Trading Village é uma web app pessoal que funciona como um dashboard
dinâmico ligado à minha conta Spot da Binance.

## Objetivos

O projeto tem como objetivo:
- visualizar rapidamente o estado do meu portefólio (equity, PnL, ordens)
- compreender o estado do mercado (macro + técnico)
- receber sugestões de compra e venda (não obrigatórias)
- tornar o acompanhamento diário leve, visual e intuitivo

A interface é inspirada numa aldeia estilo Konoha (Naruto), onde cada NPC
representa um papel específico (portefólio, notícias, técnico, especialistas
por moeda, traders semi-automáticos, etc.).

Este projeto:
- é 100% pessoal
- não é um produto público
- não promete lucros
- não executa trades automaticamente por defeito

É uma ferramenta de **decisão assistida**, não um bot autónomo.

---

## Arquitetura de Alto Nível

O sistema está organizado em **4 camadas**:

### Layer 1: Data Collection
Coleta de dados brutos da Binance (preços, conta, ordens, trades), notícias crypto (RSS feeds) e sentiment global (Fear & Greed Index).

### Layer 2: Core Processing
Processamento central: cálculo de indicadores técnicos (RSI, EMAs, volume, support/resistance) e análise de sentiment por asset (LLM daily summary).

### Layer 3: Decision Engines
Motores de decisão que geram signals de trading (Levi Engine para scalping, Obito Engine para swing) e analyzers que geram summaries (8 NPCs).

### Layer 4: Presentation
Interface visual: 8 NPC cards, Positions Dashboard, Notifications (Telegram + Web).

**Fluxo:** Raw Data → Indicators → Signals/Summaries → UI

---

## Os 8 NPCs

1. **Shikamaru** - Portfolio Manager (equity, PnL, ordens, holdings)
2. **Itachi** - Macro & News (Fear & Greed, notícias, eventos de risco)
3. **Tanjiro** - Technical Analysis Overview (RSI multi-asset, EMAs, market regime)
4. **Levi** - Scalping Trader (setups 5m/15m, budget configurável, targets 1-2%)
5. **Obito** - Swing Trader (setups 1h/4h, budget configurável, targets 5-10%)
6. **Eren** - BTC Specialist (BTC como regime indicator, risk-on/off)
7. **Gojo** - SOL Specialist (análise técnica dedicada SOL)
8. **Sung Jin-Woo** - SUI Specialist (análise técnica dedicada SUI)

---

## Características Chave

### Position Cards (Granular Tracking)
Cada compra é uma **posição isolada** com identidade própria, entry price, P&L individual e ordens associadas. Clareza mental total.

### Budget Management
Virtual budgets separados por trader (Levi, Obito, Manual) com hard validation pré-trade. Impossível ultrapassar limites alocados.

### Semi-Automatic Trading
Levi e Obito geram signals com confidence scoring. User aprova via Telegram ou Web antes da execução. User mantém controlo total.

### Backtesting Obrigatório
Nenhuma estratégia vai para produção sem validação histórica. Métricas mínimas: Win Rate > 55%, Profit Factor > 1.5, Max Drawdown < 15%.

### Real-time Notifications
Telegram Bot + Web Notifications para signals de alta confidence. Aprovação inline com contexto completo.

---

## Fases de Desenvolvimento

### Phase 1: Foundation
Database completo, collectors (Binance, News, Sentiment), Technical Analysis Engine, UI básico (8 NPC cards, Positions Dashboard), manual trading.

### Phase 1.5: Backtesting & Validation (CRÍTICO)
Implementar backtesting system, testar estratégias Levi e Obito com dados históricos, ajustar regras até passar critérios. **Não prosseguir sem validação.**

### Phase 2: Semi-Automatic Trading
Levi e Obito engines (signals com aprovação), Telegram Bot, Web notifications, Budget Management (hard validation), Signal lifecycle completo.

### Phase 3: Advanced Features
Scoring multi-factor, indicadores avançados, trailing stops automáticos, performance analytics, A/B testing de estratégias.

### Phase 4: Automation (Opcional, Futuro)
Modo automático com guardrails restritos, budget diário para auto-trading, kill-switch automático, Machine Learning opcional.

---

## Documentação Técnica

Para detalhes técnicos completos, consultar:
- **[docs/plans/2026-01-13-multi-pipeline-system-design.md](docs/plans/2026-01-13-multi-pipeline-system-design.md)** - Design técnico aprovado com database schema, API endpoints, deployment, scheduling.
