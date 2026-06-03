import { ArrowLeft, SignOut } from '@phosphor-icons/react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function Header({ title, subtitle, onBack, rightSlot }: HeaderProps) {
  const { logout } = useAuth();

  return (
    <header className="app-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {onBack && (
          <button className="btn-voltar" onClick={onBack} aria-label="Voltar">
            <ArrowLeft size={18} weight="bold" />
          </button>
        )}
        <div>
          <h1>{title}</h1>
          {subtitle && <div className="hdr-sub">{subtitle}</div>}
        </div>
      </div>
      {rightSlot ?? (
        <button className="btn-sair" onClick={logout}>
          <SignOut size={14} weight="bold" />
          Sair
        </button>
      )}
    </header>
  );
}
