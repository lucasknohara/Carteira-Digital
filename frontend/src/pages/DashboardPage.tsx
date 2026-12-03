import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CreditCard, Plus, Wallet, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, Feedback, Loading } from '../components/Feedback';
import { apiPaths, apiRequest } from '../lib/api';
import type { CarteiraResponse, ChavePix, ExtratoPaginado, LancamentoExtrato } from '../types/api';
import { centsToBRL, formatDate } from '../utils/format';

export function DashboardPage() {
  const [wallet, setWallet] = useState<CarteiraResponse | null>(null);
  const [transactions, setTransactions] = useState<LancamentoExtrato[]>([]);
  const [keyCount, setKeyCount] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError('');
      const [walletResult, statementResult, keysResult] = await Promise.allSettled([
        apiRequest<CarteiraResponse>(apiPaths.wallet),
        apiRequest<ExtratoPaginado>(`${apiPaths.transactions}?page=1&limit=5`),
        apiRequest<ChavePix[]>(apiPaths.pixKeys),
      ]);
      if (!active) return;
      if (walletResult.status === 'fulfilled') setWallet(walletResult.value);
      else setError('Não foi possível carregar os dados da carteira. Confira a conexão com a API.');
      if (statementResult.status === 'fulfilled') {
        setTransactions(statementResult.value.lancamentos ?? []);
        setTransactionCount(statementResult.value.paginacao?.total ?? statementResult.value.lancamentos?.length ?? 0);
      }
      if (keysResult.status === 'fulfilled') setKeyCount(Array.isArray(keysResult.value) ? keysResult.value.length : 0);
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, []);

  const balance = wallet?.saldoEmCentavos ?? wallet?.saldo_em_centavos ?? '0';

  return (
    <>
      <PageHeader eyebrow="RESUMO DA CONTA" title="Visão geral" description="Seu saldo e as movimentações mais recentes, em um só lugar." />
      {error && <Feedback message={error} />}
      {loading ? <Loading label="Carregando sua visão geral..." /> : (
        <>
          <section className="dashboard-grid">
            <div className="balance-card">
              <div className="balance-card-top"><div><span className="balance-label">SALDO DISPONÍVEL</span><span className="balance-caption">Saldo da sua carteira</span></div><div className="balance-icon"><Wallet size={21} /></div></div>
              <div className="balance-value">{centsToBRL(balance)}</div>
              <div className="balance-card-bottom"><span><i className="balance-status-dot" /> Saldo atualizado</span><Link to="/app/extrato">Ver extrato <ArrowRight size={14} /></Link></div>
              <div className="balance-decoration balance-decoration-one" /><div className="balance-decoration balance-decoration-two" />
            </div>
            <div className="summary-card"><div className="summary-icon summary-purple"><WalletCards size={20} /></div><span className="summary-label">CHAVES PIX</span><strong>{keyCount.toString().padStart(2, '0')}</strong><span className="summary-helper">Chaves cadastradas</span><Link to="/app/pix" className="summary-link">Gerenciar chaves <ArrowRight size={14} /></Link></div>
            <div className="summary-card"><div className="summary-icon summary-green"><CreditCard size={20} /></div><span className="summary-label">MOVIMENTAÇÕES</span><strong>{transactionCount.toString().padStart(2, '0')}</strong><span className="summary-helper">No seu histórico</span><Link to="/app/extrato" className="summary-link">Ver histórico <ArrowRight size={14} /></Link></div>
          </section>
          <section className="quick-actions-section"><div className="section-heading"><div><span className="eyebrow">ACESSO RÁPIDO</span><h2>O que você precisa fazer?</h2></div></div><div className="quick-actions-grid"><Link to="/app/transferir" className="quick-action"><div className="quick-action-icon quick-action-blue"><ArrowUpRight size={21} /></div><div><strong>Fazer transferência</strong><span>Envie dinheiro via PIX</span></div><ArrowRight size={17} className="quick-arrow" /></Link><Link to="/app/pix" className="quick-action"><div className="quick-action-icon quick-action-purple"><Plus size={21} /></div><div><strong>Adicionar chave PIX</strong><span>Cadastre uma nova chave</span></div><ArrowRight size={17} className="quick-arrow" /></Link></div></section>
          <section className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">ATIVIDADE</span><h2>Movimentações recentes</h2></div><Link className="text-link with-arrow" to="/app/extrato">Ver todas <ArrowRight size={15} /></Link></div>
            {transactions.length === 0 ? <EmptyState title="Nenhuma movimentação ainda" description="Quando você fizer ou receber uma transferência, ela aparecerá aqui." /> : <div className="transaction-list">{transactions.map((item) => <TransactionRow key={item.id} item={item} />)}</div>}
          </section>
        </>
      )}
    </>
  );
}

export function TransactionRow({ item }: { item: LancamentoExtrato }) {
  const outgoing = item.tipo === 'DEBIT';
  return <div className="transaction-row"><div className={`transaction-symbol ${outgoing ? 'symbol-out' : 'symbol-in'}`}>{outgoing ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}</div><div className="transaction-main"><strong>{item.descricao || (outgoing ? 'Transferência enviada' : 'Transferência recebida')}</strong><span>{outgoing ? 'Enviado' : 'Recebido'} · Carteira {item.carteiraContraparteId}</span></div><div className="transaction-meta"><strong className={outgoing ? 'amount-out' : 'amount-in'}>{outgoing ? '− ' : '+ '}{centsToBRL(item.valorEmCentavos)}</strong><span>{formatDate(item.criadoEm)}</span></div></div>;
}
