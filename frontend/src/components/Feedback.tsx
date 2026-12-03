import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export function Feedback({ message, type = 'error' }: { message: string; type?: 'error' | 'success' | 'info' }) {
  const Icon = type === 'success' ? CheckCircle2 : type === 'info' ? Info : AlertCircle;
  return <div className={`feedback feedback-${type}`} role="status"><Icon size={17} /><span>{message}</span></div>;
}

export function Loading({ label = 'Carregando...' }: { label?: string }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><div className="empty-icon"><Info size={22} /></div><strong>{title}</strong><p>{description}</p></div>;
}
