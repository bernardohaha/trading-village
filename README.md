# 🏘️ Trading Village

Personal cryptocurrency trading dashboard connected to Binance Spot account.

## 📋 Descrição

Trading Village é uma aplicação web pessoal que funciona como um dashboard de decisão assistida para trading de criptomoedas. Integra-se com a API da Binance (modo read-only) e apresenta análises através de NPCs inspirados em personagens de anime.

**Características principais:**
- 📊 Dashboard com visualização de portefólio e métricas
- 🤖 7 NPCs especializados (Portfolio, Macro, Técnico, Scalping, SUI, SOL, BTC)
- 🔒 Integração read-only com Binance Spot
- 💾 SQLite para armazenamento local e respostas instantâneas
- 🎮 Interface inspirada em aldeias de jogos (Konoha/Naruto)

## 🏗️ Arquitetura

### Backend
- **Framework:** FastAPI (Python)
- **Database:** SQLite
- **API Client:** python-binance
- **Jobs:** APScheduler para snapshots automáticos

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **State Management:** @tanstack/react-query
- **HTTP Client:** Axios

## 🚀 Setup Rápido

### Pré-requisitos
- Python 3.10+
- Node.js 18+
- API Keys da Binance (read-only)

### 1. Clone o repositório

```bash
git clone https://github.com/yourusername/trading-village.git
cd trading-village
```

### 2. Setup Backend

```bash
cd backend

# Criar virtual environment
python -m venv venv

# Ativar (Windows)
venv\Scripts\activate
# Ativar (Linux/Mac)
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt

# Configurar environment variables
copy .env.example .env
# Editar .env com suas API keys

# Inicializar database
python scripts/init_db.py

# Executar servidor
python -m app.main
```

Backend disponível em: `http://localhost:8000`

### 3. Setup Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev
```

Frontend disponível em: `http://localhost:5173`

## 📁 Estrutura do Projeto

```
trading-village/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── main.py         # Entry point
│   │   ├── config.py       # Configurações
│   │   ├── database/       # SQLite + SQLAlchemy
│   │   ├── collectors/     # Binance data collectors
│   │   ├── jobs/           # Background jobs
│   │   └── api/            # API routes
│   ├── scripts/            # Utility scripts
│   └── requirements.txt
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API client
│   │   ├── types/         # TypeScript types
│   │   └── styles/        # CSS styles
│   └── package.json
├── docs/                   # Documentação completa
└── README.md
```

## 🎭 NPCs (Personagens)

Cada NPC representa um papel específico de análise:

1. **Shikamaru** - Portfolio Manager (equity, PnL, ordens)
2. **Itachi** - Macro & News (Fear & Greed, notícias)
3. **Tanjiro** - Technical Analysis (RSI, EMAs, suporte/resistência)
4. **Levi** - Scalping Specialist (setups curto prazo)
5. **Sung Jin-Woo** - SUI Specialist
6. **Gojo** - SOL Specialist
7. **Eren** - BTC Specialist (regime de mercado)

## 📊 Fases do Projeto

### ✅ Fase 0: Documentação
- Visão, arquitetura e guidelines completas

### 🚧 Fase 1: MVP (Em Progresso)
- [x] Setup projeto (backend + frontend)
- [x] Estrutura de pastas
- [x] Configurações básicas
- [ ] Database schema + migrations
- [ ] Integração Binance
- [ ] Primeiro NPC (Shikamaru)
- [ ] Dashboard funcional

### 📅 Fase 2: Especialistas 24/7
- Indicadores técnicos automáticos
- Especialistas por moeda (SUI, SOL, BTC)
- Jobs de atualização contínua

### 📅 Fase 3: Interface Pixel Art
- Aldeia interativa estilo Konoha
- NPCs clicáveis no mapa
- Animações e transições

### 📅 Fase 4: Sugestões Avançadas
- LLM para análises contextuais
- Sugestões de compra/venda
- (Opcional) Execução semi-automática com limites

## 🔒 Segurança

- ⚠️ **IMPORTANTE:** Use apenas API keys com permissões **READ-ONLY**
- 🔐 Nunca commitar `.env` com credenciais reais
- 📝 Binance keys devem estar configuradas apenas para leitura de conta Spot

## 📚 Documentação Completa

Ver pasta `/docs` para documentação detalhada:
- [00_OVERVIEW.md](docs/00_OVERVIEW.md) - Visão geral
- [01_VISION.md](docs/01_VISION.md) - Filosofia e princípios
- [02_NPCS.md](docs/02_NPCS.md) - Definições dos NPCs
- [03_DATA_MODEL.md](docs/03_DATA_MODEL.md) - Schema da base de dados
- [04_SYSTEM_FLOW.md](docs/04_SYSTEM_FLOW.md) - Fluxo do sistema
- [05_UI_UX.md](docs/05_UI_UX.md) - Guidelines de interface
- [06_RULES_GUARDRAILS.md](docs/06_RULES_GUARDRAILS.md) - Regras de segurança
- [07_ROADMAP.md](docs/07_ROADMAP.md) - Roadmap de desenvolvimento

## ⚖️ Disclaimer

Este projeto é uma ferramenta pessoal de **decisão assistida**, não um bot de trading autônomo.

- ❌ Não garante lucros
- ❌ Não executa trades automaticamente (por padrão)
- ✅ Auxilia na tomada de decisões
- ✅ Fornece análises e contexto

**Use por sua conta e risco. Trading de criptomoedas envolve risco significativo.**

## 📄 Licença

Este é um projeto pessoal. Uso interno apenas.
