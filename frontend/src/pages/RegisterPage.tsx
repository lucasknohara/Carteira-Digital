import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound, Wallet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../lib/api';
import { Feedback } from '../components/Feedback';

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/app" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (senha !== confirmacao) { setError('As senhas não coincidem.'); return; }
    if (senha.length < 8) { setError('A senha precisa ter pelo menos 8 caracteres.'); return; }
    setLoading(true);
    try {
      await register({ nome, email, senha });
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível criar sua conta. Tente novamente.');
    } finally { setLoading(false); }
  }

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div className="auth-brand"><span className="brand-mark brand-mark-light">d.</span><span>digital<span>wallet</span></span></div>
        <div className="showcase-copy"><div className="showcase-pill"><span className="pulse-dot" /> SUA CARTEIRA COMEÇA AQUI</div><h1>O primeiro passo<br />para ter tudo<br /><em>em ordem.</em></h1><p>Crie sua conta para acompanhar seu saldo, cadastrar chaves PIX e organizar suas movimentações.</p><div className="showcase-feature"><div className="feature-icon"><ShieldCheck size={19} /></div><div><strong>Simples e organizado</strong><span>Uma experiência feita para você.</span></div></div></div>
        <div className="showcase-footer"><Wallet size={16} /> Digital Wallet <span>·</span> ambiente demonstrativo</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand"><span className="brand-mark">d.</span><strong>digital<span>wallet</span></strong></div>
        <div className="auth-form-wrap register-form-wrap">
          <div className="auth-heading"><div className="auth-icon"><Wallet size={22} /></div><span className="eyebrow">NOVA CONTA</span><h2>Crie sua conta</h2><p>Preencha os dados para começar a usar sua carteira.</p></div>
          {error && <Feedback message={error} />}
          <form className="form-stack" onSubmit={handleSubmit}>
            <label className="field-label">Nome completo</label><div className="input-wrap"><UserRound size={18} /><input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como podemos te chamar?" autoComplete="name" required /></div>
            <label className="field-label">E-mail</label><div className="input-wrap"><Mail size={18} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="email" required /></div>
            <label className="field-label">Senha</label><div className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo de 8 caracteres" autoComplete="new-password" minLength={8} required /><button className="input-icon-button" type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Mostrar ou ocultar senha">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            <label className="field-label">Confirmar senha</label><div className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} placeholder="Digite a senha novamente" autoComplete="new-password" required /></div>
            <button className="button button-primary button-full button-large" type="submit" disabled={loading}>{loading ? 'Criando conta...' : 'Criar minha conta'} {!loading && <ArrowRight size={17} />}</button>
          </form>
          <p className="auth-switch">Já tem uma conta? <Link to="/login">Entrar</Link></p>
          <p className="auth-legal">Seus dados serão usados para criar sua conta neste ambiente demonstrativo.</p>
        </div>
        <div className="auth-bottom-note">Digital Wallet <span>·</span> Projeto demonstrativo</div>
      </section>
    </div>
  );
}

