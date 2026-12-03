import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function NotFoundPage() {
  return <div className="not-found-page"><div className="not-found-icon"><Compass size={30} /></div><span className="eyebrow">ERRO 404</span><h1>Essa página não existe.</h1><p>O endereço pode ter mudado ou não estar disponível.</p><Link to="/app" className="button button-primary"><ArrowLeft size={16} /> Voltar ao início</Link></div>;
}
