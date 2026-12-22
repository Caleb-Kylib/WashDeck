import { ChevronsUpDown, LogOut, Monitor, Moon, Settings, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { formatKenyanPhone } from '@/core/phone';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/features/auth/useAuth';
import { useUiStore, type Theme } from '@/lib/stores/ui';
import { initials } from '@/lib/utils';
import type { ShellArea } from '../navigation';

export function useSignOut() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  return async () => {
    await signOut();
    navigate('/login', { replace: true });
    toast.success(t('auth.signedOut'));
  };
}

export const THEME_OPTIONS: { value: Theme; icon: typeof Sun; labelKey: string }[] = [
  { value: 'light', icon: Sun, labelKey: 'shell.themeLight' },
  { value: 'dark', icon: Moon, labelKey: 'shell.themeDark' },
  { value: 'system', icon: Monitor, labelKey: 'shell.themeSystem' },
];

export function UserMenu({ area }: { area: ShellArea }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, role, isSuperAdmin, can } = useAuth();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const signOut = useSignOut();
  if (!user) return null;

  const roleLabel = area === 'platform' && isSuperAdmin ? t('roles.super_admin') : role ? t(`roles.${role}`) : '';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex min-h-12 w-full items-center gap-3 rounded-control px-2 py-2 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={t('shell.userMenu')}
      >
        <Avatar className="h-9 w-9">
          <AvatarFallback>{initials(user.name || user.phone.slice(-4))}</AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{user.name || formatKenyanPhone(user.phone)}</span>
          <span className="block truncate text-xs text-muted-foreground">{roleLabel}</span>
        </span>
        <ChevronsUpDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <span className="block text-sm font-semibold text-foreground">{user.name}</span>
          <span className="block text-xs">{formatKenyanPhone(user.phone)}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t('shell.theme')}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme} onValueChange={(v) => setTheme(v as Theme)}>
          {THEME_OPTIONS.map(({ value, icon: Icon, labelKey }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon aria-hidden="true" />
              {t(labelKey)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {area === 'tenant' && can('settings.manage') && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate('/app/settings')}>
              <Settings aria-hidden="true" />
              {t('nav.settings')}
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOut aria-hidden="true" />
          {t('common.signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
