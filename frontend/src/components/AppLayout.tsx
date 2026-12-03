import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      {menuOpen && (
        <button
          className="mobile-scrim"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside className={`sidebar-wrap ${menuOpen ? 'sidebar-wrap-open' : ''}`}>
        <div className="mobile-sidebar-head">
          <span className="mobile-sidebar-caption">NAVEGAÇÃO</span>
          <button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Fechar menu">
            <X size={19} />
          </button>
        </div>
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </aside>

      <main className="main-shell">
        <div className="mobile-topbar">
          <button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
            <Menu size={21} />
          </button>
          <span className="brand-mark mobile-brand-mark">d.</span>
          <span className="mobile-brand">digital<span>wallet</span></span>
          <span className="mobile-spacer" />
        </div>
        <Topbar />
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
