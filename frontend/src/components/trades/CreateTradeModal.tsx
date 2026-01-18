import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tradesApi } from '../../services/tradesApi';

interface CreateTradeModalProps {
  onClose: () => void;
}

const CreateTradeModal: React.FC<CreateTradeModalProps> = ({ onClose }) => {
  const [asset, setAsset] = useState('');
  const [capital, setCapital] = useState('');
  const [entryPrice, setEntryPrice] = useState('');
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: { asset: string; capital_invested: number; entry_price: number }) =>
      tradesApi.createTrade(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades'] });
      onClose();
    },
  });

  const importMutation = useMutation({
    mutationFn: () => tradesApi.importFromBinance(),
    onSuccess: (response) => {
      alert(`${response.data.imported} trades importados com sucesso!`);
      queryClient.invalidateQueries({ queryKey: ['trades'] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      asset: asset.toUpperCase(),
      capital_invested: parseFloat(capital),
      entry_price: parseFloat(entryPrice),
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Criar Novo Trade</h2>

        {/* Manual Creation */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Asset</label>
            <input
              type="text"
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              placeholder="SUI"
              required
            />
          </div>

          <div className="form-group">
            <label>Capital Investido (€)</label>
            <input
              type="number"
              step="0.01"
              value={capital}
              onChange={(e) => setCapital(e.target.value)}
              placeholder="100.00"
              required
            />
          </div>

          <div className="form-group">
            <label>Preço de Entrada (€)</label>
            <input
              type="number"
              step="0.0001"
              value={entryPrice}
              onChange={(e) => setEntryPrice(e.target.value)}
              placeholder="1.80"
              required
            />
          </div>

          <button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Criando...' : 'Criar Trade Manual'}
          </button>
        </form>

        <div className="divider">OU</div>

        {/* Binance Import */}
        <button
          className="import-btn"
          onClick={() => importMutation.mutate()}
          disabled={importMutation.isPending}
        >
          {importMutation.isPending ? 'Importando...' : 'Importar da Binance'}
        </button>

        <button className="close-btn" onClick={onClose}>
          Fechar
        </button>
      </div>
    </div>
  );
};

export default CreateTradeModal;
