import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Ellipsis, LogOut } from 'lucide-react';
import { formatKenyanPhone } from '@/core/phone';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { useAuth } from '@/features/auth/useAuth';
import { useUiStore, type Theme } from '@/lib/stores/ui';
import { cn, initials } from '@/lib/utils';
import { splitMobileNav, type NavItem, type ShellArea } from '../navigation';
import { THEME_OPTIONS, useSignOut } from './UserMenu';

const tabClass = (active: boolean) =>
  cn(
    'flex min-h-touch flex-1 flex-col items-center justify-center gap-0.5 px-1 pt-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
    active ? 'text-primary' : 'text-muted-foreground',
  );

/** Mobile bottom tab bar: up to four role-permitted tabs plus "More". */
export function BottomTabBar({ area, items }: { area: ShellArea; items: NavItem[] }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const { tabs, overflow } = splitMobileNav(items);
  const moreActive = overflow.some((i) => location.pathname.startsWith(i.to) && i.to !== '/app' && i.to !== '/platform');

  return (
    <>
      <nav
        aria-label={t('nav.main')}
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pb-safe backdrop-blur supports-[backdrop-filter]:bg-card/85"
      >
        <ul className="flex">
          {tabs.map(({ key, to, labelKey, shortLabelKey, icon: Icon, end }) => (
            <li key={key} className="flex flex-1">
              <NavLink to={to} end={end} className={({ isActive }) => tabClass(isActive)}>
                {({ isActive }) => (
                  <>
                    <span className={cn('flex h-7 w-12 items-center justify-center rounded-full', isActive && 'bg-secondary')}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="max-w-full truncate">{t(shortLabelKey ?? labelKey)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
          <li className="flex flex-1">
            <button
              type="button"
              className={tabClass(moreActive)}
              onClick={() => setMoreOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
            >
              <span className={cn('flex h-7 w-12 items-center justify-center rounded-full', moreActive && 'bg-secondary')}>
                <Ellipsis className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>{t('nav.more')}</span>
            </button>
          </li>
        </ul>
      </nav>
      <MoreSheet open={moreOpen} onOpenChange={setMoreOpen} area={area} items={overflow} />
    </>
  );
}

function MoreSheet({
  open,
  onOpenChange,
  area,
  items,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  area: ShellArea;
  items: NavItem[];
}) {
  const { t } = useTranslation();
  const { user, role, isSuperAdmin } = useAuth();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const signOut = useSignOut();
  const close = () => onOpenChange(false);
  const roleLabel = area === 'platform' && isSuperAdmin ? t('roles.super_admin') : role ? t(`roles.${role}`) : '';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="gap-0">
        <SheetHeader className="pb-3">
          <SheetTitle>{t('shell.moreTitle')}</SheetTitle>
          {user && (
            <SheetDescription asChild>
              <div className="flex items-center gap-3 pt-2">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{initials(user.name || user.phone.slice(-4))}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{user.name || formatKenyanPhone(user.phone)}</p>
                  <p className="truncate text-xs">{roleLabel}</p>
                </div>
              </div>
            </SheetDescription>
          )}
        </SheetHeader>
        <SheetBody className="space-y-4 pb-4">
          {items.length > 0 && (
            <ul className="divide-y rounded-control border">
              {items.map(({ key, to, labelKey, icon: Icon, end }) => (
                <li key={key}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={close}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-touch items-center gap-3 px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                        isActive && 'text-primary',
                      )
                    }
                  >
                    <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    <span className="flex-1">{t(labelKey)}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </NavLink>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-3 rounded-control border p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{t('shell.language')}</span>
              <LanguageToggle />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{t('shell.theme')}</span>
              <ToggleGroup
                type="single"
                value={theme}
                onValueChange={(v) => v && setTheme(v as Theme)}
                aria-label={t('shell.theme')}
              >
                {THEME_OPTIONS.map(({ value, icon: Icon, labelKey }) => (
                  <ToggleGroupItem key={value} value={value} aria-label={t(labelKey)} className="px-3">
                    <Icon aria-hidden="true" />
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              close();
              void signOut();
            }}
            className="flex min-h-touch w-full items-center gap-3 rounded-control border px-3 text-sm font-medium text-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
            {t('common.signOut')}
          </button>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
