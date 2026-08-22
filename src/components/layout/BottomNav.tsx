import { NavLink } from 'react-router-dom';
import { NAV_DESTINATIONS } from './nav';

export function BottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-bg-elevated-1/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Primary"
    >
      <div className="flex items-stretch justify-evenly px-3 py-2">
        {NAV_DESTINATIONS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex w-full flex-col items-center gap-1 rounded-2xl px-3 py-2 transition-colors ${
                isActive ? 'bg-brand-primary/15' : ''
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={22}
                  strokeWidth={2}
                  className={isActive ? 'text-brand-primary' : 'text-text-tertiary'}
                />
                <span className={`text-[11px] ${isActive ? 'font-semibold text-text-primary' : 'text-text-tertiary'}`}>
                  {label}
                </span>
                <span
                  className={`h-[3px] w-4 rounded-full transition-colors ${
                    isActive ? 'bg-brand-primary' : 'bg-transparent'
                  }`}
                />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
