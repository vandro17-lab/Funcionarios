import type { Icon } from '@phosphor-icons/react';

export interface NavTab {
  id: string;
  label: string;
  Icon: Icon;
  badge?: number;
}

interface BottomNavProps {
  tabs: NavTab[];
  active: string;
  onChange: (id: string) => void;
}

export function BottomNav({ tabs, active, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      {tabs.map(tab => (
        <button
          key={tab.id}
          className={`nb${active === tab.id ? ' on' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          <div className="ic" style={{ position: 'relative' }}>
            <tab.Icon size={22} weight={active === tab.id ? 'fill' : 'regular'} />
            {!!tab.badge && tab.badge > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4,
                minWidth: 16, height: 16, borderRadius: 8,
                background: '#ff3030', color: '#fff',
                fontSize: '.52rem', fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '0 3px', border: '2px solid var(--bg2)',
              }}>
                {tab.badge > 9 ? '9+' : tab.badge}
              </span>
            )}
          </div>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
