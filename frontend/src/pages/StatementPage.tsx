import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
} from 'lucide-react';

import { PageHeader } from '../components/PageHeader';
import { EmptyState, Feedback, Loading } from '../components/Feedback';

import { apiPaths, apiRequest, ApiError } from '../lib/api';

import type {
  ExtratoPaginado,
  LancamentoExtrato,
} from '../types/api';

import { centsToBRL, formatDate } from '../utils/format';

const PAGE_SIZE = 10;

export function StatementPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ExtratoPaginado | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStatement = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiRequest<ExtratoPaginado>(
        `${apiPaths.transactions}?page=${page}&limit=${PAGE_SIZE}`
      );

      setData(response);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível carregar seu extrato.'
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadStatement();
  }, [loadStatement]);

  const pagination = data?.paginacao;
  const transactions = data?.lancamentos ?? [];
  const totalPages = pagination?.totalPaginas ?? 0;

  return (
    <>
      <PageHeader
        eyebrow="MOVIMENTAÇÕES"
        title="Extrato"
        description="Entradas e saídas registradas na sua carteira."
        action={
          <button
            className="button button-secondary"
            onClick={() => void loadStatement()}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Atualizar
          </button>
        }
      />

      <section className="panel statement-panel">
        <div className="statement-toolbar">
          <div>
            <span className="eyebrow">HISTÓRICO DA CONTA</span>
            <h2>Todas as movimentações</h2>

            <span className="statement-subtitle">
              {pagination
                ? `${pagination.total} movimentação(ões) encontradas`
                : 'Carregando informações'}
            </span>
          </div>

          <div className="toolbar-actions">
            <span className="filter-chip">
              Mais recentes primeiro
            </span>
          </div>
        </div>

        {error && <Feedback message={error} />}

        {loading ? (
          <Loading label="Carregando seu extrato..." />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="Nenhuma movimentação encontrada"
            description="Suas transferências enviadas e recebidas aparecerão aqui."
          />
        ) : (
          <>
            <div className="statement-table-wrap">
              <table className="statement-table">
                <thead>
                  <tr>
                    <th>Movimentação</th>
                    <th>Data</th>
                    <th>Chave PIX utilizada</th>
                    <th>Status</th>
                    <th className="align-right">Valor</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((item) => (
                    <StatementRow key={item.id} item={item} />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="statement-mobile-list">
              {transactions.map((item) => (
                <MobileStatementRow key={item.id} item={item} />
              ))}
            </div>
          </>
        )}

        <div className="pagination-bar">
          <span className="pagination-info">
            {pagination
              ? `Página ${pagination.pagina} de ${pagination.totalPaginas || 1}`
              : `Página ${page}`}
          </span>

          <div className="pagination-controls">
            <button
              className="pagination-button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              aria-label="Página anterior"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="pagination-current">{page}</span>

            <button
              className="pagination-button"
              disabled={loading || totalPages === 0 || page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              aria-label="Próxima página"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      <div className="statement-footnote">
        <Download size={15} />
        O extrato apresenta as movimentações registradas no Ledger da sua carteira.
      </div>
    </>
  );
}

function StatementRow({ item }: { item: LancamentoExtrato }) {
  const outgoing = item.tipo === 'DEBIT';

  return (
    <tr>
      <td>
        <div className="table-transaction">
          <div
            className={`transaction-symbol ${
              outgoing ? 'symbol-out' : 'symbol-in'
            }`}
          >
            {outgoing ? (
              <ArrowUpRight size={17} />
            ) : (
              <ArrowDownLeft size={17} />
            )}
          </div>

          <div>
            <strong>
              {item.descricao ||
                (outgoing
                  ? 'Transferência enviada'
                  : 'Transferência recebida')}
            </strong>

            <span>
              {outgoing ? 'Saída' : 'Entrada'} · ID #{item.transferenciaId}
            </span>
          </div>
        </div>
      </td>

      <td className="date-cell">
        {formatDate(item.criadoEm)}
      </td>

      <td>
        <span
          className="counterpart"
          title={item.chavePixDestino ?? 'Chave PIX não registrada'}
        >
          {item.chavePixDestino || 'Chave PIX não registrada'}
        </span>
      </td>

      <td>
        <span
          className={`status-pill ${
            item.status === 'CONCLUIDA'
              ? 'status-done'
              : item.status === 'PENDENTE'
                ? 'status-pending'
                : 'status-failed'
          }`}
        >
          {item.status}
        </span>
      </td>

      <td
        className={`align-right amount-cell ${
          outgoing ? 'amount-out' : 'amount-in'
        }`}
      >
        {outgoing ? '− ' : '+ '}
        {centsToBRL(item.valorEmCentavos)}
      </td>
    </tr>
  );
}

function MobileStatementRow({ item }: { item: LancamentoExtrato }) {
  const outgoing = item.tipo === 'DEBIT';

  return (
    <div className="mobile-statement-item">
      <div
        className={`transaction-symbol ${
          outgoing ? 'symbol-out' : 'symbol-in'
        }`}
      >
        {outgoing ? (
          <ArrowUpRight size={17} />
        ) : (
          <ArrowDownLeft size={17} />
        )}
      </div>

      <div className="mobile-statement-main">
        <strong>
          {item.descricao ||
            (outgoing
              ? 'Transferência enviada'
              : 'Transferência recebida')}
        </strong>

        <span>{formatDate(item.criadoEm)}</span>

        <span>
          Chave PIX: {item.chavePixDestino || 'Não registrada'}
        </span>
      </div>

      <strong className={outgoing ? 'amount-out' : 'amount-in'}>
        {outgoing ? '− ' : '+ '}
        {centsToBRL(item.valorEmCentavos)}
      </strong>
    </div>
  );
}
