import { NavLink } from 'react-router-dom';
import { ArrowLeftRight, LayoutDashboard, LogOut, ReceiptText, ShieldCheck, WalletCards } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { initials } from '../utils/format';

const navigation = [
  { to: '/app', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/app/pix', label: 'Chaves PIX', icon: WalletCards },
  { to: '/app/transferir', label: 'Transferir', icon: ArrowLeftRight },
  { to: '/app/extrato', label: 'Extrato', icon: ReceiptText },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();

  return (
    <div className="sidebar-inner">
      <div className="brand-lockup">
        <span className="brand-mark">d.</span>
        <span className="brand-name">digital<span>wallet</span></span>
      </div>

      <div className="workspace-label">SUA CONTA</div>
      <nav className="side-nav" aria-label="Navegação principal">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <span className="sidebar-note-icon"><ShieldCheck size={16} /></span>
          <div>
            <strong>Antes de enviar</strong>
            <span>Confira a chave e o valor da transferência.</span>
          </div>
        </div>

        <div className="sidebar-user">
          <div className="avatar">{initials(user?.nome || 'Usuário')}</div>
          <div className="sidebar-user-info">
            <strong>{user?.nome || 'Minha conta'}</strong>
            <span>{user?.email || 'Conta Digital Wallet'}</span>
          </div>
          <button className="logout-button" onClick={logout} title="Sair da conta" aria-label="Sair da conta">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
