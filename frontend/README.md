# Trading Village - Frontend

Frontend da aplicação Trading Village, construído com React, TypeScript e Vite.

## Setup Inicial

### 1. Instalar Dependências

```bash
npm install
```

### 2. Executar em Modo de Desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em: `http://localhost:5173`

### 3. Build para Produção

```bash
npm run build
```

### 4. Preview do Build

```bash
npm run preview
```

## Estrutura do Projeto

```
frontend/
├── src/
│   ├── main.tsx              # Entry point
│   ├── App.tsx               # Componente principal
│   ├── components/
│   │   ├── Dashboard.tsx     # Layout principal com grid de NPCs
│   │   └── NPCCard.tsx       # Card individual de NPC
│   ├── services/
│   │   └── api.ts            # Cliente HTTP (axios)
│   ├── types/
│   │   └── index.ts          # TypeScript types
│   └── styles/
│       └── global.css        # Estilos globais
├── package.json
├── vite.config.ts
├── tsconfig.json
└── index.html
```

## Tecnologias Utilizadas

- **React 18** - Library UI
- **TypeScript** - Type safety
- **Vite** - Build tool e dev server
- **Axios** - HTTP client
- **@tanstack/react-query** - State management e cache de dados

## Features Implementadas

- ✅ Dashboard com grid de 7 NPCs
- ✅ Card de Shikamaru (Portfolio Manager) com dados reais
- ✅ Auto-refresh a cada 1 minuto via React Query
- ✅ Health check da API
- ✅ Design responsivo
- ✅ Tema dark inspirado em interface de trading

## NPCs (Personagens)

1. **Shikamaru** - Portfolio Manager (implementado)
2. **Itachi** - Macro & News (em breve)
3. **Tanjiro** - Technical Analysis (em breve)
4. **Levi** - Scalping Specialist (em breve)
5. **Sung Jin-Woo** - SUI Specialist (em breve)
6. **Gojo** - SOL Specialist (em breve)
7. **Eren** - BTC Specialist (em breve)

## Próximos Passos

1. Implementar restantes NPCs no backend
2. Adicionar loading states mais sofisticados
3. Adicionar animações e transições
4. Implementar drill-down (clique no card para ver detalhes)
5. Adicionar interface de aldeia pixel art (Fase 3)
