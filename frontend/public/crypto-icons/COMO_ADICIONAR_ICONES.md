# Como Adicionar Ícones de Criptomoedas

## Passo a Passo

1. **Obtenha os ícones das moedas** (PNG com fundo transparente)
   - Você pode baixar de sites como:
     - CoinGecko: https://www.coingecko.com/
     - Crypto Icons: https://cryptoicons.org/
     - Ou criar seus próprios ícones

2. **Salve os arquivos nesta pasta** (`frontend/public/crypto-icons/`) com os seguintes nomes:
   - `btc.png` - Para Bitcoin
   - `sui.png` - Para SUI
   - `sol.png` - Para Solana
   - `eth.png` - Para Ethereum

3. **Formato recomendado:**
   - Formato: PNG
   - Fundo: Transparente
   - Tamanho: 64x64px ou maior (será redimensionado automaticamente)

4. **Após adicionar os arquivos:**
   - Recarregue a página no navegador
   - Os ícones aparecerão automaticamente ao lado dos nomes das moedas

## Exemplo de Estrutura

```
frontend/public/crypto-icons/
  ├── btc.png      ← Adicione aqui
  ├── sui.png      ← Adicione aqui
  ├── sol.png      ← Adicione aqui
  ├── eth.png      ← Adicione aqui
  └── README.md
```

## Adicionar Mais Moedas

Se quiser adicionar mais moedas, edite o arquivo:
`frontend/src/components/CurrencyIcon.tsx`

E adicione no mapeamento `currencyMap`:

```typescript
'BNB': 'bnb.png',
'BINANCE': 'bnb.png',
```

Depois adicione o arquivo `bnb.png` nesta pasta.
