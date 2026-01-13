# Modelo de Dados

Base de dados principal: SQLite.

Objetivo:
- respostas instantâneas para a UI
- histórico simples e auditável
- suporte a métricas 24h

Tabelas principais:
- account_snapshots
- balances_snapshots
- orders
- trades
- price_snapshots
- indicators
- npc_state
- fear_greed
- news_items

A tabela `npc_state` é central:
- contém o resumo pronto a render
- evita chamadas constantes ao LLM
- permite UI rápida e leve
