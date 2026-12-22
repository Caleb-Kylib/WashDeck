import { NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/shared/PageHeader';
import { useAuth } from '@/features/auth/useAuth';
import { SETTINGS_SECTIONS } from '@/app/navigation';
import { cn } from '@/lib/utils';

/** Settings frame: vertical section list on desktop, scrollable chips on mobile. */
export default function SettingsLayout() {
  const { t } = useTranslation();
  const { can } = useAuth();
  const sections = SETTINGS_SECTIONS.filter((s) => can(s.permission));

  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeader title={t('settings.title')} />
      <div className="grid gap-4 lg:grid-cols-[220px_1fr] lg:gap-6">
        <nav aria-label={t('settings.title')}>
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
            {sections.map((s) => (
              <li key={s.key} className="shrink-0">
                <NavLink
                  to={s.key}
                  className={({ isActive }) =>
                    cn(
                      'flex h-12 items-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-10 lg:rounded-control lg:border-0 lg:px-3',
                      isActive
                        ? 'border-primary bg-secondary text-secondary-foreground'
                        : 'bg-card text-muted-foreground hover:bg-accent hover:text-foreground lg:bg-transparent',
                    )
                  }
                >
                  {t(`settings.sections.${s.key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
