import { NavLink } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { NAV_DESTINATIONS } from './nav';
import { OnDeviceBadge } from '@/components/ui/OnDeviceBadge';

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border-subtle bg-bg-elevated-1 px-4 py-6 md:flex">
      <div className="flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-cyan">
          <Sparkles size={18} className="text-text-primary" />
        </div>
        <div>
          <p className="text-lg font-bold leading-tight text-text-primary">MoneyAI</p>
          <p className="text-xs text-text-tertiary">Your AI Money Assistant</p>
        </div>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Primary">
        {NAV_DESTINATIONS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-primary/15 text-text-primary'
                  : 'text-text-secondary hover:bg-bg-elevated-2 hover:text-text-primary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={19} className={isActive ? 'text-brand-primary' : 'text-text-tertiary'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <OnDeviceBadge className="self-start" />
    </aside>
  );
}
