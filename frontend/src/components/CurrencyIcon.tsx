import React, { useState } from 'react';

interface CurrencyIconProps {
  currency: string;
  size?: number;
  className?: string;
}

/**
 * Mapeia nomes de moedas para seus símbolos/ícones
 * Suporta variações comuns de nomes (ex: BTC, Bitcoin, bitcoin)
 */
const getCurrencyIconPath = (currency: string): string | null => {
  const normalized = currency.toUpperCase().trim();
  
  // Debug: verificar o nome normalizado
  if (normalized === 'BTC' || normalized === 'BITCOIN') {
    console.log(`[CurrencyIcon] Looking for icon for: "${currency}" (normalized: "${normalized}")`);
  }
  
  // Mapeamento de nomes de moedas para arquivos de ícones
  const currencyMap: Record<string, string> = {
    // Bitcoin
    'BTC': 'btc.png',
    'BITCOIN': 'btc.png',
    
    // Ethereum
    'ETH': 'eth.png',
    'ETHEREUM': 'eth.png',
    
    // Solana
    'SOL': 'sol.png',
    'SOLANA': 'sol.png',
    
    // SUI
    'SUI': 'sui.png',
    
    // Adicione mais moedas conforme necessário
    // Exemplo:
    // 'BNB': 'bnb.png',
    // 'BINANCE': 'bnb.png',
    // 'ADA': 'ada.png',
    // 'CARDANO': 'ada.png',
  };
  
  return currencyMap[normalized] || null;
};

/**
 * Componente que exibe o ícone de uma moeda junto com seu nome
 */
const CurrencyIcon: React.FC<CurrencyIconProps> = ({ 
  currency, 
  size = 24,
  className = '' 
}) => {
  const [imageError, setImageError] = useState(false);
  const iconPath = getCurrencyIconPath(currency);
  
  if (!iconPath) {
    // Se não houver ícone mapeado, retorna apenas o texto
    return <span className={className}>{currency}</span>;
  }
  
  const imageSrc = `/crypto-icons/${iconPath}`;
  
  return (
    <span className={`currency-icon ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      {!imageError && (
        <img 
          src={imageSrc}
          alt={currency}
          style={{ 
            width: `${size}px`, 
            height: `${size}px`,
            objectFit: 'contain',
            display: 'block'
          }}
          onError={(e) => {
            // Se a imagem não carregar, marca como erro
            const target = e.currentTarget as HTMLImageElement;
            console.warn(`Failed to load icon for ${currency} from ${imageSrc}`, {
              src: target.src,
              naturalWidth: target.naturalWidth,
              naturalHeight: target.naturalHeight
            });
            setImageError(true);
          }}
          onLoad={(e) => {
            // Confirma que a imagem carregou
            const target = e.currentTarget as HTMLImageElement;
            console.log(`Successfully loaded icon for ${currency} from ${imageSrc}`, {
              naturalWidth: target.naturalWidth,
              naturalHeight: target.naturalHeight
            });
          }}
        />
      )}
      <span>{currency}</span>
    </span>
  );
};

/**
 * Versão apenas do ícone (sem texto)
 */
export const CurrencyIconOnly: React.FC<Omit<CurrencyIconProps, 'currency'> & { currency: string }> = ({ 
  currency, 
  size = 24,
  className = '' 
}) => {
  const iconPath = getCurrencyIconPath(currency);
  
  if (!iconPath) {
    return null;
  }
  
  return (
    <img 
      src={`/crypto-icons/${iconPath}`}
      alt={currency}
      className={className}
      style={{ 
        width: `${size}px`, 
        height: `${size}px`,
        objectFit: 'contain'
      }}
      onError={(e) => {
        e.currentTarget.style.display = 'none';
      }}
    />
  );
};

export default CurrencyIcon;
