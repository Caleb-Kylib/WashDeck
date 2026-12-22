import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/shared/Logo';
import { cn } from '@/lib/utils';
import type { NavItem, ShellArea } from '../navigation';
import { BranchSwitcher } from './BranchSwitcher';
import { UserMenu } from './UserMenu';

/** Persistent 240px desktop sidebar: logo, branch switcher, nav, user menu. */
export function Sidebar({ area, items }: { area: ShellArea; items: NavItem[] }) {
  const { t } = useTranslation();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-sidebar flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2 px-4">
        <Logo />
        {area === 'platform' && <Badge variant="secondary">{t('shell.platformBadge')}</Badge>}
      </div>
      {area === 'tenant' && (
        <div className="px-3 pb-3">
          <BranchSwitcher />
        </div>
      )}
      <nav aria-label={t('nav.main')} className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          {items.map(({ key, to, labelKey, icon: Icon, end }) => (
            <li key={key}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'bg-sidebar-active text-sidebar-active-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t(labelKey)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t p-3">
        <UserMenu area={area} />
      </div>
    </aside>
  );
}
