# Fluxo do Sistema

1. Collectors obtêm dados da Binance (Spot, read-only)
2. Dados são guardados na base de dados
3. Jobs atualizam métricas e indicadores
4. Cada NPC gera o seu resumo
5. O resumo é guardado em `npc_state`
6. A UI apenas lê `npc_state`
7. O LLM só é chamado quando:
   - o utilizador pede detalhe
   - o utilizador pede explicação
   - o utilizador pede sugestão
