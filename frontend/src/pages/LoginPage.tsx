import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Wallet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../lib/api';
import { Feedback } from '../components/Feedback';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState((location.state as { message?: string } | null)?.message || '');

  if (isAuthenticated) return <Navigate to="/app" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await login(email, senha);
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(from || '/app', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível entrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div className="auth-brand"><span className="brand-mark brand-mark-light">d.</span><span>digital<span>wallet</span></span></div>
        <div className="showcase-copy">
          <div className="showcase-pill"><span className="pulse-dot" /> SUA CONTA, DO SEU JEITO</div>
          <h1>Dinheiro em ordem.<br /><em>Mais clareza no dia a dia.</em></h1>
          <p>Saldo, chaves PIX e movimentações reunidos em um só lugar. Uma visão direta do que acontece com a sua carteira.</p>
          <div className="showcase-feature">
            <div className="feature-icon"><ShieldCheck size={19} /></div>
            <div><strong>Uma visão simples da sua carteira</strong><span>Acompanhe entradas, saídas e saldo sem perder o contexto.</span></div>
          </div>
        </div>
        <div className="showcase-footer"><ShieldCheck size={16} /> Digital Wallet <span>·</span> ambiente demonstrativo</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand"><span className="brand-mark">d.</span><strong>digital<span>wallet</span></strong></div>
        <div className="auth-form-wrap">
          <div className="auth-heading"><div className="auth-icon"><Wallet size={22} /></div><span className="eyebrow">BEM-VINDO DE VOLTA</span><h2>Acesse sua conta</h2><p>Entre com seus dados para continuar.</p></div>
          {success && <Feedback type="success" message={success} />}
          {error && <Feedback message={error} />}
          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field-label">E-mail</label>
            <div className="input-wrap"><Mail size={18} /><input type="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
            <div className="field-row"><label className="field-label">Senha</label><span className="field-hint">Sua senha cadastrada</span></div>
            <div className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} placeholder="Sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required /><button className="input-icon-button" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            <button className="button button-primary button-full button-large" type="submit" disabled={loading}>{loading ? 'Entrando...' : 'Entrar na minha conta'} {!loading && <ArrowRight size={17} />}</button>
          </form>
          <div className="auth-divider"><span /> <small>OU</small> <span /></div>
          <p className="auth-switch">Ainda não tem uma conta? <Link to="/register">Criar conta grátis</Link></p>
          <p className="auth-legal">Ao entrar, você acessa o ambiente demonstrativo da Digital Wallet.</p>
        </div>
        <div className="auth-bottom-note">Digital Wallet <span>·</span> Projeto demonstrativo</div>
      </section>
    </div>
  );
}
