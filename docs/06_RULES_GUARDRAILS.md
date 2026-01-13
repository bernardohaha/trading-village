# Regras & Guardrails

O Trading Village opera com múltiplas camadas de proteção e controlo.

---

## Operação Base

### Spot Trading Only
- O sistema opera **apenas em SPOT**
- Sem futures, sem margin, sem leverage
- Exposição máxima = capital disponível

### PnL Calculation
- O PnL diário é calculado por **equity** (snapshot-based)
- Comparação equity atual vs equity 24h atrás
- Método transparente e auditável

### User Control
- O utilizador mantém **sempre controlo final**
- Nenhum NPC executa ordens automaticamente por defeito (Phase 1-2)
- Sugestões não são obrigatórias

---

## Budget Isolation

### Virtual Budgets
- **Budget separado por trader:** Levi, Obito, Manual
- Cada trader tem budget_total configurável pelo user
- Exemplo: Levi €50, Obito €100, Manual €200

### Hard Validation (Pre-Trade)

Antes de sugerir qualquer trade, o sistema valida:

1. **Budget disponível**
   ```
   budget_used = Σ(positions WHERE status='open' AND trader_id=X).invested_amount
   budget_available = budget_total - budget_used

   Validação: trade_size ≤ budget_available
   ```

2. **Limites diários**
   ```
   today_trades < max_trades_per_day
   ```

3. **Max loss diário**
   ```
   today_pnl > -max_daily_loss
   ```
   Se perda diária exceder limite → trader desativa automaticamente até 00:00 UTC

4. **Position size**
   ```
   trade_size ≤ budget_total × max_position_pct
   ```

**Se qualquer validação falhar** → signal rejeitado automaticamente, não notifica user.

### Impossível Ultrapassar Limites
- Hard validation no código impede sugestões que violem limites
- User não recebe notificações de signals inválidos
- Budget tracking em tempo real (atualizado a cada 30s)

---

## Risk Limits

### Max Trades Per Day
- Configurável por trader (exemplo: Levi max 10 trades/dia, Obito max 5 trades/dia)
- Previne overtrading
- Reset diário às 00:00 UTC

### Max Daily Loss
- Configurável por trader (exemplo: Levi max -€10/dia, Obito max -€20/dia)
- Stop automático se atingido
- Trader desativa até próximo dia

### Max Position Size
- % máximo do budget_total por trade
- Exemplo: Levi max 50% (€25 de €50), Obito max 50% (€50 de €100)
- Previne concentração excessiva

### Stop Loss Obrigatório
- Toda position criada tem stop loss associado
- Calculado automaticamente pelo engine (Levi 1-2%, Obito 3-5%)
- User pode ajustar manualmente depois

---

## Backtesting Obrigatório (Phase 1.5)

### Princípio Fundamental
**Nenhuma estratégia vai para produção sem validação histórica.**

### Métricas Mínimas Obrigatórias

| Métrica | Target | Descrição |
|---------|--------|-----------|
| **Win Rate** | > 55% | % de trades lucrativos |
| **Profit Factor** | > 1.5 | Lucro total / Perda total |
| **Max Drawdown** | < 15% | Maior perda consecutiva |
| **Sharpe Ratio** | > 1.0 | Retorno ajustado ao risco |

### Processo de Validação

1. **Carregar dados históricos** (últimos 6 meses via Binance API)
2. **Calcular indicadores** para cada candle histórico
3. **Aplicar estratégia** (Levi rules ou Obito rules)
4. **Simular trades** até stop loss ou take profit
5. **Calcular métricas** finais
6. **Aprovar ou rejeitar** estratégia

**Critério de Aprovação:**
- Win Rate > 55% **AND**
- Profit Factor > 1.5 **AND**
- Max Drawdown < 15%

**Se estratégia NÃO passar** → ajustar regras e re-testar. **NÃO** ir para produção.

### Phase 1.5 Dedicada
- Phase 1.5 é **exclusivamente** para backtesting
- Nenhum código de produção avança sem passar Phase 1.5
- Documentar resultados de backtesting antes de prosseguir

---

## User Control & Transparency

### Aprovação Obrigatória (Phase 1-2)
- **Levi e Obito geram signals** → User aprova via Telegram ou Web
- Execução só ocorre **após aprovação explícita**
- Sem execução automática (Phase 1-2)

### Kill-Switch Per Trader
- User pode desativar qualquer trader a qualquer momento
- Toggle `is_active` em `trader_configs`
- Desativado → nenhum signal gerado

### Histórico Completo e Auditável
- Todas as trades em `trades` table
- Todas as positions em `positions` table
- Todos os signals (aprovados/rejeitados) em `trade_signals` table
- Snapshots históricos de account, balances, prices

### Notificações Transparentes
- Signal mostra **razões claras** (ex: RSI oversold, volume spike)
- User vê confidence score
- User vê stop loss e take profit sugeridos
- User decide com contexto completo

---

## Automação Futura (Phase 4 - Opcional)

Se user optar por automação (Phase 4):

### Guardrails Restritos
- **Budget diário limitado** (ex: max €20/dia para auto-trading)
- **Max loss diário global** (ex: -€50/dia → sistema desliga completamente)
- **Kill-switch automático** se perda exceder threshold

### Modo Opt-In
- Automação **não é default**
- User deve ativar explicitamente
- Pode reverter para manual a qualquer momento

### Monitorização Constante
- Logs detalhados de todas as decisões automáticas
- Alertas se comportamento anómalo
- User recebe summary diário de atividade automática

---

## Segurança da API Binance

### Read-Only API (Phase 1)
- Collectors usam API read-only
- Sem permissões de trading

### Trading API (Phase 2+)
- Permissões mínimas necessárias (Spot Trading)
- **Sem Futures, sem Margin**
- API keys armazenadas de forma segura (env variables, nunca committed)
- IP whitelist na Binance (recomendado)

---

## Resumo dos Guardrails

### Budget
✅ Virtual budgets separados por trader
✅ Hard validation pré-trade
✅ Impossível ultrapassar limites

### Risk
✅ Max trades por dia
✅ Max loss diário
✅ Max position size (%)
✅ Stop loss obrigatório

### Backtesting
✅ Phase 1.5 dedicada
✅ Métricas mínimas obrigatórias
✅ Nenhuma estratégia sem validação

### User Control
✅ Aprovação obrigatória (Phase 1-2)
✅ Kill-switch per trader
✅ Histórico completo e auditável
✅ Notificações transparentes

### Automação Futura
✅ Opt-in (não default)
✅ Guardrails restritos
✅ Monitorização constante

---

## Prioridade

**A prioridade é segurança e clareza.**

Melhor sugerir menos trades com alta confidence do que muitos trades arriscados.
