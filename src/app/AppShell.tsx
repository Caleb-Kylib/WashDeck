import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { PageSkeleton } from '@/components/shared/LoadingState';
import { LogoMark } from '@/components/shared/Logo';
import { OfflineBanner } from '@/components/shared/OfflineBanner';
import { useAuth } from '@/features/auth/useAuth';
import { useIsDesktop } from '@/lib/hooks/useMediaQuery';
import type { ShellArea } from './navigation';
import { BottomTabBar } from './layout/BottomTabBar';
import { BranchSwitcher } from './layout/BranchSwitcher';
import { Sidebar } from './layout/Sidebar';
import { DateRangeSelect, NotificationsMenu, SearchBox } from './layout/TopBarControls';
import { useNavItems } from './layout/useNavItems';

function SkipLink() {
  const { t } = useTranslation();
  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-control bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      {t('shell.skipToContent')}
    </a>
  );
}

function PageOutlet() {
  // Route chunks load inside the shell so navigation chrome stays put.
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Outlet />
    </Suspense>
  );
}

/**
 * One shell for every authenticated page. It swaps chrome by breakpoint:
 * desktop gets a sidebar and top bar, mobile a compact header and bottom tabs.
 * Pages are shared and render inside <main> unchanged.
 */
export function AppShell({ area }: { area: ShellArea }) {
  const isDesktop = useIsDesktop();
  const items = useNavItems(area);
  const { can } = useAuth();
  const { t } = useTranslation();

  if (isDesktop) {
    return (
      <div className="min-h-dvh">
        <SkipLink />
        <Sidebar area={area} items={items} />
        <div className="pl-sidebar">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/95 px-6 backdrop-blur">
            {area === 'tenant' ? <SearchBox /> : <div className="flex-1" />}
            <div className="ml-auto flex items-center gap-2">
              {area === 'tenant' && can('dashboard.view') && <DateRangeSelect />}
              <NotificationsMenu />
              <LanguageToggle />
            </div>
          </header>
          <OfflineBanner />
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-6 py-6 outline-none xl:px-8">
            <PageOutlet />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <SkipLink />
      <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b bg-background/95 px-2 pt-safe backdrop-blur">
        <LogoMark className="ml-2 h-7 w-7" />
        {area === 'tenant' ? (
          <BranchSwitcher compact className="flex-1" />
        ) : (
          <div className="flex flex-1 items-center gap-2 px-2">
            <span className="font-bold">{t('common.appName')}</span>
            <Badge variant="secondary">{t('shell.platformBadge')}</Badge>
          </div>
        )}
        <NotificationsMenu />
      </header>
      <OfflineBanner />
      {/* Bottom padding keeps content clear of the tab bar and any sticky page action. */}
      <main id="main" tabIndex={-1} className="px-4 pb-28 pt-4 outline-none">
        <PageOutlet />
      </main>
      <BottomTabBar area={area} items={items} />
    </div>
  );
}
