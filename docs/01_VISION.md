# Visão & Filosofia do Projeto

Este projeto privilegia **clareza, rapidez e controlo humano**.

## Princípios Base

### Dados primeiro, LLM depois
- Dados reais primeiro, LLM segundo
- Indicadores técnicos calculados programaticamente
- LLM apenas para summaries e contexto

### Resumos curtos antes de detalhes
- Summary-first approach em toda a UI
- Drill-down opcional para detalhes
- Nunca mostrar texto longo por defeito

### O utilizador decide sempre
- User mantém controlo total
- Trading semi-automático com aprovação obrigatória (Fase 1-2)
- Automação total opcional e com guardrails muito restritos (Fase 4)

### Position tracking granular
- Cada compra é uma posição isolada com identidade própria
- Clareza mental: evita confusão com múltiplas entradas no mesmo asset
- Permite estratégias diferentes por position (scale out, stops diferentes)

### Budget isolation
- Hard validation impede ultrapassar limites
- Virtual budgets separados por trader (Levi, Obito, Manual)
- Impossível exceder budget alocado

### Backtesting obrigatório
- Nenhuma estratégia vai para produção sem validação histórica
- Métricas mínimas obrigatórias: Win Rate > 55%, Profit Factor > 1.5, Max Drawdown < 15%
- Phase 1.5 dedicada exclusivamente a backtesting

---

## Características do Sistema

O sistema deve:
- ser rápido (cards instantâneos, sem cálculos pesados no carregamento)
- ser leve (texto curto, sem "conversa de IA" desnecessária)
- ser auditável (cada sugestão tem base em dados reais)

---

## Papel do LLM

O papel do LLM neste projeto é:
- resumir informação
- contextualizar dados
- sugerir cenários
- explicar o "porquê" das coisas

O LLM **não** deve:
- inventar dados
- executar ordens diretamente
- tomar decisões irreversíveis
- adicionar complexidade desnecessária

---

## Progressão Técnica

### Rule-Based → Scoring → ML

**Fase 1:** Começar simples com estratégias rule-based
- Regras claras e testáveis (ex: RSI < 30 AND Volume spike > 1.5x)
- Fácil de debugar e ajustar
- Backtesting obrigatório

**Fase 2-3:** Evoluir para scoring multi-factor se necessário
- Combinar múltiplos indicadores com pesos
- Confidence scoring dinâmico
- Ajuste de thresholds baseado em performance

**Fase 4 (Opcional):** Machine Learning apenas se houver dados suficientes e ganhos comprovados
- Requer histórico de trades significativo (6+ meses)
- Validação rigorosa vs estratégias rule-based
- Mantém interpretabilidade

---

## Objetivo Final

O objetivo não é maximizar trades, mas sim **melhorar decisões**.
