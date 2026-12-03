import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Copy, KeyRound, Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, Feedback, Loading } from '../components/Feedback';
import { apiPaths, apiRequest, ApiError } from '../lib/api';
import type { ChavePix, TipoChavePix } from '../types/api';
import { formatDate, pixKeyValue } from '../utils/format';

export function PixKeysPage() {
  const [keys, setKeys] = useState<ChavePix[]>([]);
  const [tipo, setTipo] = useState<TipoChavePix>('EMAIL');
  const [chave, setChave] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState<number | null>(null);

  const loadKeys = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const data = await apiRequest<ChavePix[]>(apiPaths.pixKeys);
      setKeys(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível carregar suas chaves PIX.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadKeys(); }, [loadKeys]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setSuccess('');
    const normalized = tipo === 'EMAIL' ? chave.trim().toLowerCase() : chave.trim();
    if (!normalized) { setError('Informe a chave PIX.'); return; }
    setSaving(true);
    try {
      await apiRequest(apiPaths.pixKeys, { method: 'POST', body: JSON.stringify({ tipo, chave: normalized }) });
      setChave(''); setSuccess('Chave PIX cadastrada com sucesso.');
      await loadKeys();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível cadastrar a chave PIX.');
    } finally { setSaving(false); }
  }

  async function copyKey(key: string, id: number) {
    try { await navigator.clipboard.writeText(key); setCopied(id); window.setTimeout(() => setCopied(null), 1600); }
    catch { setError('Não foi possível copiar a chave neste navegador.'); }
  }

  return (
    <>
      <PageHeader eyebrow="PIX" title="Chaves PIX" description="Cadastre e consulte as chaves vinculadas à sua carteira." action={<button className="button button-secondary" onClick={() => void loadKeys()}><RefreshCw size={16} /> Atualizar</button>} />
      <div className="content-two-column pix-layout">
        <section className="panel form-panel">
          <div className="panel-heading"><div><span className="eyebrow">CADASTRO</span><h2>Adicionar uma chave</h2></div><div className="panel-heading-icon"><Plus size={19} /></div></div>
          <p className="panel-intro">Cadastre uma chave para facilitar o recebimento de transferências.</p>
          {error && <Feedback message={error} />}{success && <Feedback type="success" message={success} />}
          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="pix-type">Tipo de chave</label>
            <select id="pix-type" className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value as TipoChavePix)}><option value="EMAIL">E-mail</option><option value="CPF">CPF</option><option value="TELEFONE">Telefone</option></select>
            <label className="field-label" htmlFor="pix-key">Chave</label>
            <input id="pix-key" className="form-input" value={chave} onChange={(e) => setChave(e.target.value)} placeholder={tipo === 'EMAIL' ? 'voce@email.com' : tipo === 'CPF' ? '000.000.000-00' : '(11) 99999-9999'} required />
            <div className="form-hint"><ShieldCheck size={15} /> Sua chave ficará vinculada à carteira autenticada.</div>
            <button className="button button-primary button-full" type="submit" disabled={saving}>{saving ? 'Cadastrando...' : 'Cadastrar chave'} <Plus size={16} /></button>
          </form>
        </section>
        <section className="panel keys-panel">
          <div className="panel-heading"><div><span className="eyebrow">CADASTRADAS</span><h2>Suas chaves <span className="count-pill">{keys.length}</span></h2></div><div className="panel-heading-icon purple-icon"><KeyRound size={19} /></div></div>
          {loading ? <Loading label="Carregando chaves..." /> : keys.length === 0 ? <EmptyState title="Você ainda não tem chaves" description="Cadastre sua primeira chave PIX usando o formulário ao lado." /> : <div className="key-list">{keys.map((item) => {
            const value = pixKeyValue(item);
            return <div className="key-card" key={item.id}><div className="key-type-icon"><KeyRound size={18} /></div><div className="key-details"><span className="key-type-label">{item.tipo}</span><strong>{value}</strong><span className="key-created">{item.criadoEm || item.criado_em ? `Cadastrada em ${formatDate((item.criadoEm || item.criado_em) as string)}` : 'Chave vinculada à sua carteira'}</span></div><button className="icon-button key-copy" onClick={() => void copyKey(value, item.id)} title="Copiar chave" aria-label="Copiar chave">{copied === item.id ? <span className="copied-label">Copiado</span> : <Copy size={17} />}</button></div>;
          })}</div>}
          <div className="keys-note"><ShieldCheck size={16} /><span>As chaves exibidas pertencem à sua carteira. Por segurança, elas não podem ser transferidas para outra conta por esta tela.</span></div>
        </section>
      </div>
    </>
  );
}
