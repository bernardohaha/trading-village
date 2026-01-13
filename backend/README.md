# Trading Village - Backend

Backend da aplicação Trading Village, construído com FastAPI e Python.

## Setup Inicial

### 1. Criar Virtual Environment

```bash
python -m venv venv
```

### 2. Ativar Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Instalar Dependências

```bash
pip install -r requirements.txt
```

### 4. Configurar Variáveis de Ambiente

Copiar o arquivo `.env.example` para `.env`:

```bash
copy .env.example .env  # Windows
cp .env.example .env    # Linux/Mac
```

Editar o arquivo `.env` e adicionar suas API keys da Binance:

```
BINANCE_API_KEY=your_actual_api_key
BINANCE_API_SECRET=your_actual_api_secret
```

**IMPORTANTE:** Certifica-te que as API keys têm APENAS permissões de leitura (read-only)!

### 5. Inicializar Base de Dados

```bash
python scripts/init_db.py
```

### 6. Executar o Servidor

```bash
python -m app.main
```

Ou com uvicorn diretamente:

```bash
uvicorn app.main:app --reload
```

O servidor estará disponível em: `http://localhost:8000`

## Endpoints Disponíveis

- `GET /` - Informação sobre a API
- `GET /health` - Health check
- `GET /docs` - Documentação interativa (Swagger UI)
- `GET /redoc` - Documentação alternativa (ReDoc)

## Estrutura do Projeto

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # Entry point FastAPI
│   ├── config.py            # Configurações
│   ├── database/
│   │   ├── connection.py    # Gestão de conexões SQLite
│   │   └── models.py        # Modelos SQLAlchemy
│   ├── collectors/
│   │   └── binance_collector.py  # Cliente Binance
│   ├── jobs/
│   │   └── snapshot_job.py  # Jobs agendados
│   └── api/
│       └── routes/
│           ├── portfolio.py # Endpoints de portefólio
│           └── npcs.py      # Endpoints dos NPCs
├── scripts/
│   └── init_db.py           # Script de inicialização DB
├── requirements.txt
├── .env.example
└── README.md
```

## Próximos Passos

1. Implementar `database/connection.py` e `models.py`
2. Implementar `collectors/binance_collector.py`
3. Implementar jobs de snapshot
4. Criar endpoints dos NPCs
5. Testar integração com Binance

## Shikamaru (Portfolio) - Atualizar Dados

Este script faz leitura da Binance (read-only), atualiza snapshots e grava o resumo do Shikamaru em `npc_state`.

```bash
python scripts/refresh_shikamaru.py
```

No Windows, se `python` não existir:

```bash
py scripts/refresh_shikamaru.py
```

Requer `.env` com `BINANCE_API_KEY` e `BINANCE_API_SECRET`.
