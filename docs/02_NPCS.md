# NPCs do Sistema

Cada NPC representa um papel distinto dentro da aldeia.
Os NPCs observam, analisam e comunicam.

O sistema tem **8 NPCs** organizados em **2 categorias**:
- **Analyzers** (6 NPCs) - Geram summaries informativos
- **Traders** (2 NPCs) - Geram signals de trading semi-automáticos

---

## ANALYZERS

### Shikamaru — Portefólio / Conta

**Categoria:** Analyzer

**Função:**
- Equity total da conta
- PnL das últimas 24h (por equity)
- Número de trades recentes
- Ordens abertas
- Exposição por ativo
- Top holdings

**Dados lidos:**
- `account_snapshots`
- `balances_snapshots`
- `trades`
- `orders`

**Card (resumo):**
"Equity €1234. 24h +2.3% (€28). Ordens: 3. Top: BTC, SOL, SUI."

**Modal (detalhes):**
- Tabelas de balances
- Histórico de trades
- Gráfico de equity 24h/7d/30d

---

### Itachi — Macro & Notícias

**Categoria:** Analyzer

**Função:**
- Fear & Greed Index
- Notícias macro relevantes
- Eventos de risco (hoje / semana)
- Contexto global do mercado crypto

**Dados lidos:**
- `fear_greed`
- `news_items`

**Card (resumo):**
"Fear & Greed: 62/100. Risco macro médio. 8 notícias hoje."

**Modal (detalhes):**
- Fear & Greed histórico (gráfico)
- News feed completo
- Filtros por asset/impacto

---

### Tanjiro — Análise Técnica Geral

**Categoria:** Analyzer

**Função:**
- RSI (multi-timeframe, multi-asset)
- EMAs (50 / 200)
- Market regime (bullish/bearish/range)
- Zonas de suporte e resistência
- Overview técnico de todos os assets

**Dados lidos:**
- `indicators` (múltiplos assets)

**Card (resumo):**
"Mercado bullish. RSI(1h): BTC 58 | SOL 52 | SUI 55."

**Modal (detalhes):**
- Heatmap de RSI (multi-timeframe)
- Tabela de indicadores por asset
- Market regime summary

---

### Eren — Especialista BTC (Regime de Mercado)

**Categoria:** Analyzer

**Função:**
- BTC como indicador de regime
- Risk-on / risk-off
- Volatilidade e tendência
- Impacto no mercado geral

**Dados lidos:**
- `indicators` (BTCUSDT)

**Card (resumo):**
"BTC risk-on. Vol moderada. Tendência bullish (EMA50 > EMA200)."

**Modal (detalhes):**
- Gráfico BTC (TradingView widget)
- Indicadores técnicos detalhados
- Correlação com altcoins

---

### Gojo — Especialista SOL

**Categoria:** Analyzer

**Função:**
- Monitorização contínua de SOL
- Análise técnica dedicada
- News & sentiment específico SOL
- Sugestões de contexto (não execução)

**Dados lidos:**
- `indicators` (SOLUSDT)
- `sentiment_summaries` (SOLUSDT)

**Card (resumo):**
"SOL range. RSI 4h: 45. Sentiment neutral."

**Modal (detalhes):**
- Gráfico SOL (TradingView widget)
- Indicadores técnicos detalhados
- News & sentiment summary

---

### Sung Jin-Woo — Especialista SUI

**Categoria:** Analyzer

**Função:**
- Monitorização contínua de SUI
- Análise técnica dedicada
- News & sentiment específico SUI
- Sugestões de contexto (não execução)

**Dados lidos:**
- `indicators` (SUIUSDT)
- `sentiment_summaries` (SUIUSDT)

**Card (resumo):**
"SUI bullish. RSI 1h: 62. News: lançamento de DEX."

**Modal (detalhes):**
- Gráfico SUI (TradingView widget)
- Indicadores técnicos detalhados
- News & sentiment summary

---

## TRADERS

### Levi — Scalping Trader

**Categoria:** Trader (Decision Engine)

**Função:**
- Identificar setups de scalping em timeframes curtos (5m, 15m)
- Gerar signals de BUY com confidence scoring
- Validar budget disponível antes de notificar
- Targets pequenos (1-2%), stops apertados (1-2%)

**Budget:** Configurável pelo user (exemplo: €50)

**Frequência:** Analisa mercado a cada 5 minutos

**Estratégia (Phase 1 - Rule-Based):**

| Condição | Confidence Gain | Descrição |
|----------|----------------|-----------|
| RSI 5m < 30 | +25% | Oversold em timeframe curto |
| Volume spike > 1.5x | +20% | Volume anormal indica movimento |
| Price > EMA 20 | +15% | Confirmação de tendência |
| Fear & Greed < 40 | +10% | Comprar no medo (contrarian) |

**Threshold:** Só gera signal se confidence ≥ 50%

**Notificação:** Apenas signals com confidence > 70%

**Validações pré-signal:**
- Budget disponível suficiente
- Limites diários não atingidos (max trades/dia, max loss/dia)
- Position size não excede 50% do budget total

**Dados lidos:**
- `trader_configs` (Levi)
- `indicators` (watchlist)
- `positions` (budget used)
- `trade_signals` (histórico)

**Card (resumo):**
"Budget: €17/€50. Hoje: 3 trades, PnL +€2.45. 2 setups identificados."

**Modal (detalhes):**
- Performance metrics (win rate, P&L, gráfico)
- Histórico de signals (últimos 7 dias)
- Positions abertas
- Budget allocation (visual)
- Config (budget total, limites, on/off)

**Output:** `trade_signals` table (status='pending') → Telegram/Web notification → User aprova → Executa trade → Cria `position`

**IMPORTANTE:** Levi **nunca executa** automaticamente. Sempre requer aprovação do user (Phase 1-2).

---

### Obito — Swing Trader

**Categoria:** Trader (Decision Engine)

**Função:**
- Identificar setups de swing trading em timeframes maiores (1h, 4h)
- Gerar signals de BUY com confidence scoring
- Validar budget disponível antes de notificar
- Targets maiores (5-10%), stops mais largos (3-5%)

**Budget:** Configurável pelo user (exemplo: €100)

**Frequência:** Analisa mercado a cada 15 minutos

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

**Validações pré-signal:**
- Budget disponível suficiente
- Limites diários não atingidos
- Position size não excede 50% do budget total

**Dados lidos:**
- `trader_configs` (Obito)
- `indicators` (watchlist)
- `sentiment_summaries` (watchlist)
- `positions` (budget used)
- `trade_signals` (histórico)

**Card (resumo):**
"Budget: €75/€100. Semana: 2 trades, PnL +€15.00. 1 setup forte (BTC 82%)."

**Modal (detalhes):**
- Performance metrics (win rate, P&L, gráfico)
- Histórico de signals (últimos 30 dias)
- Positions abertas
- Budget allocation (visual)
- Config (budget total, limites, on/off)

**Output:** `trade_signals` table (status='pending') → Telegram/Web notification → User aprova → Executa trade → Cria `position`

**IMPORTANTE:** Obito **nunca executa** automaticamente. Sempre requer aprovação do user (Phase 1-2).

---

## Tabela Comparativa: Levi vs Obito

| Característica | Levi (Scalping) | Obito (Swing) |
|----------------|-----------------|---------------|
| **Timeframes** | 5m, 15m | 1h, 4h |
| **Frequência** | 5 minutos | 15 minutos |
| **Targets** | 1-2% | 5-10% |
| **Stops** | 1-2% | 3-5% |
| **Position Size** | 10-20% do budget | 30-50% do budget |
| **Confidence Threshold** | ≥ 50% | ≥ 70% |
| **Notification Threshold** | > 70% | > 75% |
| **Budget Típico** | €50 | €100 |
| **Holding Period** | Minutos a horas | Horas a dias |

---

## Categorização Final

**ANALYZERS (Informação):**
1. Shikamaru (Portfolio)
2. Itachi (Macro & News)
3. Tanjiro (Technical Overview)
4. Eren (BTC Specialist)
5. Gojo (SOL Specialist)
6. Sung Jin-Woo (SUI Specialist)

**TRADERS (Ação Semi-Automática):**
7. Levi (Scalping)
8. Obito (Swing)

---

## Notas Importantes

- Nenhum NPC executa ordens automaticamente por defeito (Phase 1-2)
- Sugestões não são obrigatórias
- User mantém sempre controlo final
- Levi e Obito requerem aprovação explícita via Telegram ou Web
- Automação total (Phase 4) é opcional e com guardrails muito restritos
