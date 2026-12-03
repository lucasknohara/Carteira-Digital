import { CalendarDays } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { initials } from '../utils/format';

export function Topbar() {
  const { user } = useAuth();
  const dateLabel = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <header className="topbar">
      <div className="topbar-context">
        <span className="topbar-eyebrow">ÁREA PESSOAL</span>
        <span className="topbar-greeting">Sua carteira</span>
      </div>
      <div className="topbar-actions">
        <div className="topbar-date"><CalendarDays size={15} /><span>{dateLabel}</span></div>
        <div className="topbar-profile">
          <div className="avatar avatar-small">{initials(user?.nome || 'Usuário')}</div>
          <div className="topbar-profile-copy">
            <strong>{user?.nome || 'Minha conta'}</strong>
            <span>Conta pessoal</span>
          </div>
        </div>
      </div>
    </header>
  );
}
