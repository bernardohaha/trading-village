PRD — Trade Fragments & Order Management

Projeto: Konoha Trading Village
Estado: MVP
Objetivo: Trading consciente, visual e dinâmico

1. Visão & Filosofia

O sistema de Trade Fragments transforma cada trade numa unidade consciente de decisão, em vez de um evento técnico abstrato.

O objetivo não é automatizar trading nem maximizar risco, mas:

tornar cada decisão visível

permitir realizações parciais

manter o dinheiro em movimento

combater a inércia (“dinheiro parado”)

criar clareza mental sobre exposição, lucro e risco

Este sistema privilegia consciência, controlo e leitura visual, não velocidade nem complexidade técnica.

2. Escopo do MVP
Incluído

Criação manual de trades

Importação de trades reais (Binance) — apenas como dados

Gestão visual de trades abertos

Criação de ordens de venda parciais (%)

Cálculo de PNL (€ e %)

Histórico de trades fechados

Feedback visual com NPC (gestão de ordens)

Fora de escopo (explicitamente)

Execução real de ordens na exchange

Backtesting

Estratégias automáticas

Alavancagem

Shorts

Derivativos

Copy trading

3. Conceitos-Chave
3.1 Trade Fragment

Um Trade Fragment representa uma entrada única num ativo.

Exemplo:

“Comprei 100€ de SUI a 1.80€”

Cada fragmento:

tem um capital inicial

tem um preço de entrada

evolui com ordens parciais

termina quando 100% da posição é vendida

No MVP, não há agregação de múltiplas entradas no mesmo fragmento.

3.2 Ordem Parcial

Uma ordem parcial define:

um preço alvo

uma percentagem da posição a vender

Características:

pode ser % do capital inicial ou da posição restante

é executada automaticamente no sistema

atualiza PNL, exposição e estado do trade

3.3 NPC de Gestão de Ordens

Existe 1 NPC responsável pela gestão e visibilidade das ordens.

O NPC:

não está ligado a um asset

não está ligado a uma estratégia

representa a função “Gestão de Ordens”

No MVP:

feedback visual

alertas simples

sem decisões automáticas

4. Fluxo do Utilizador (User Flow)
4.1 Criar Trade

O utilizador pode:

criar um trade manualmente

ou importar um trade existente

Dados mínimos:

Asset (ex: SUI)

Capital investido (€)

Preço de entrada

Resultado:

criação de um Trade Fragment Card

4.2 Vista Principal — Trades & Ordens

Existe uma aba dedicada a:

trades abertos

trades fechados (histórico)

Cada trade aparece como um card compacto.

4.3 Expandir Trade Fragment

Ao clicar num card, este expande (inline ou modal) e mostra:

Informação principal

Asset

Capital inicial

Preço de entrada

Valor atual da posição

PNL (€ e %)

Ordens associadas

lista de ordens parciais

estado de cada ordem:

pendente

executada

Ações

botão para criar nova ordem de venda

4.4 Criar Ordem de Venda

Criação uma de cada vez.

Campos:

Preço alvo (input manual)

Percentagem a vender

Atalhos rápidos:

Botões: 10% · 20% · 30%

Após criação:

ordem aparece imediatamente no fragmento

sistema calcula lucro esperado

exposição atualiza

5. Encerramento do Trade

Um trade é considerado fechado quando:

100% da posição foi vendida

Após encerramento:

o card passa para o histórico

mantém-se acessível

mostra resumo completo

Exemplo de histórico:
SUI — 100€ @ 1.80€ (FECHADO)
- 10% @ 1.95€
- 25% @ 2.10€
- 50% @ 2.25€
- 15% @ 2.40€
Lucro total: X€

6. PNL & Métricas
Prioridade

€ é a métrica principal

% é contextual

Disponível no MVP

PNL por trade

PNL agregado:

diário

semanal

mensal

7. Alertas (MVP)

Alertas simples e não intrusivos.

Exemplos:

“Este trade subiu 13%. Considera realizar lucro.”

“Tens 100% da posição exposta.”

“Nenhuma ordem ativa neste trade.”

Objetivo:

incentivar ação consciente

evitar inércia

reforçar ciclos vender alto / comprar baixo

8. UI / UX Guidelines (conceituais)

Cards claros, legíveis

Estado compacto vs expandido

Feedback visual de lucro/prejuízo

NPC visível como âncora cognitiva

Sem overload de informação

9. Arquitetura Mental (sem código)

Entidades principais:

TradeFragment

PartialOrder

NPCState

Estados:

TradeFragment: open / closed

PartialOrder: pending / executed

10. Fases Futuras (não aprofundar)
Visões registadas:

Execução real via Binance API

Sugestões semi-automáticas do NPC

Agregação de entradas por range de preço

Recomposição automática de capital

Integração com Daylyou (fragmentos + memória)

Análise por NPC / estratégia

11. Critério de Sucesso do MVP

O sistema é bem-sucedido se:

o utilizador entende claramente onde o dinheiro está

consegue planear vendas parciais facilmente

realiza mais trades conscientes

reduz períodos de capital parado

sente controlo e clareza, não ansiedade

12. Nota Final para Implementação

Este PRD define comportamento e intenção, não detalhes técnicos.
Nenhuma funcionalidade fora deste documento deve ser assumida no MVP.