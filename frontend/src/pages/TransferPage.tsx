import { useState, type FormEvent } from 'react';
import { ArrowDownLeft, ArrowLeftRight, ArrowRight, CheckCircle2, ClipboardCheck, Info, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { Feedback } from '../components/Feedback';
import { apiPaths, apiRequest, ApiError } from '../lib/api';
import type { TransferenciaResponse } from '../types/api';
import { centsToBRL, currencyInputToCents } from '../utils/format';

const PENDING_TRANSFER_STORAGE_KEY = 'dw_pending_transfer';

function getIdempotencyKey(fingerprint: string): string {
  try {
    const stored = sessionStorage.getItem(PENDING_TRANSFER_STORAGE_KEY);
    if (stored) {
      const pending = JSON.parse(stored) as { fingerprint?: string; key?: string };
      if (pending.fingerprint === fingerprint && pending.key) return pending.key;
    }
  } catch {
    // Se o armazenamento estiver corrompido, uma nova chave será criada.
  }
  const key = crypto.randomUUID();
  sessionStorage.setItem(PENDING_TRANSFER_STORAGE_KEY, JSON.stringify({ fingerprint, key }));
  return key;
}

export function TransferPage() {
  const [chavePixDestino, setChavePixDestino] = useState('');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<TransferenciaResponse | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setResult(null);
    let amountInCents: string;
    try { amountInCents = currencyInputToCents(valor); }
    catch (err) { setError(err instanceof Error ? err.message : 'Valor inválido.'); return; }
    if (!chavePixDestino.trim()) { setError('Informe a chave PIX de destino.'); return; }
    setLoading(true);
    try {
      const payload = { chavePixDestino: chavePixDestino.trim(), valorEmCentavos: amountInCents, descricao: descricao.trim() || null };
      const fingerprint = JSON.stringify(payload);
      const idempotencyKey = getIdempotencyKey(fingerprint);
      const response = await apiRequest<TransferenciaResponse>(apiPaths.transfers, {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify(payload),
      });
      sessionStorage.removeItem(PENDING_TRANSFER_STORAGE_KEY);
      setResult(response); setValor(''); setChavePixDestino(''); setDescricao('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível realizar a transferência.');
    } finally { setLoading(false); }
  }

  return (
    <>
      <PageHeader eyebrow="PIX · ENVIO" title="Nova transferência" description="Envie um valor para outra carteira usando a chave PIX de destino." />
      <div className="transfer-layout">
        <section className="panel transfer-panel">
          <div className="panel-heading"><div><span className="eyebrow">DADOS DO ENVIO</span><h2>Preencha os dados da transferência</h2></div><div className="panel-heading-icon"><ArrowLeftRight size={19} /></div></div>
          {error && <Feedback message={error} />}
          {result && <div className="transfer-success"><div className="success-check"><CheckCircle2 size={26} /></div><span className="eyebrow">TRANSFERÊNCIA CONCLUÍDA</span><h3>{centsToBRL(result.valorEmCentavos)}</h3><p>Sua transferência foi registrada com sucesso.</p><div className="success-reference"><span>Identificador</span><strong>#{result.id}</strong></div><Link to="/app/extrato" className="button button-primary button-full">Ver no extrato <ArrowRight size={16} /></Link></div>}
          {!result && <form className="form-stack transfer-form" onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="destination-key">Chave PIX de destino</label>
            <div className="input-wrap"><ArrowDownLeft size={18} /><input id="destination-key" value={chavePixDestino} onChange={(e) => setChavePixDestino(e.target.value)} placeholder="E-mail, CPF ou telefone" required /></div>
            <label className="field-label" htmlFor="transfer-amount">Valor da transferência</label>
            <div className="amount-input-wrap"><span>R$</span><input id="transfer-amount" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" required /></div>
            <label className="field-label" htmlFor="transfer-description">Descrição <span className="optional-label">Opcional</span></label>
            <input id="transfer-description" className="form-input" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Ex.: divisão do jantar" maxLength={255} />
            <div className="transfer-security-note"><ShieldCheck size={17} /><span>A transferência será processada pela sua carteira autenticada. Confira a chave antes de confirmar.</span></div>
            <button type="submit" className="button button-primary button-full button-large" disabled={loading}>{loading ? 'Processando...' : 'Confirmar transferência'} <ArrowRight size={17} /></button>
          </form>}
        </section>
        <aside className="transfer-aside">
          <div className="info-card"><div className="info-card-icon"><ClipboardCheck size={19} /></div><span className="eyebrow">ANTES DE CONFIRMAR</span><h3>Confira os dados com calma</h3><p>Verifique a chave PIX e o valor. Depois de concluída, a transferência movimenta as duas carteiras.</p></div>
          <div className="info-card info-card-soft"><div className="info-card-icon soft-icon"><Info size={19} /></div><h3>Como o envio acontece</h3><p>O saldo sai da sua carteira e entra na carteira vinculada à chave PIX informada. A operação fica registrada no seu extrato.</p></div>
        </aside>
      </div>
    </>
  );
}
