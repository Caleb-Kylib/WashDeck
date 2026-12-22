import { Building2, Check, ChevronsUpDown, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { homePathFor } from '@/core/permissions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/features/auth/useAuth';
import { useSessionStore } from '@/lib/stores/session';
import { cn } from '@/lib/utils';

/**
 * Tenant + branch switcher. Users can belong to several car washes (with a
 * different role in each) and several branches within one.
 */
export function BranchSwitcher({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { memberships, tenant, branch, activeMembership } = useAuth();
  const setActiveTenant = useSessionStore((s) => s.setActiveTenant);

  if (!tenant) return null;

  const select = (tenantId: string, branchId: string) => {
    const changingTenant = tenantId !== activeMembership?.tenantId;
    setActiveTenant(tenantId, branchId);
    if (changingTenant) {
      // A different tenant may mean a different role: land on that role's home.
      const role = memberships.find((m) => m.tenantId === tenantId)?.role ?? null;
      navigate(homePathFor(role));
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'flex min-h-12 w-full items-center gap-2 rounded-control border bg-card px-3 py-2 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-11',
          compact && 'max-w-[60vw] border-0 bg-transparent px-2 hover:bg-accent',
          className,
        )}
        aria-label={`${t('shell.switchBranch')}. ${t('shell.currentBranch', { branch: `${tenant.name}, ${branch?.name ?? ''}` })}`}
      >
        <Building2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{tenant.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{branch?.name}</span>
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        {memberships.map((m, i) => (
          <DropdownMenuGroup key={m.id}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="flex items-center justify-between gap-2">
              <span className="truncate">{m.tenant.name}</span>
              <span className="shrink-0 font-normal">{t(`roles.${m.role}`)}</span>
            </DropdownMenuLabel>
            {m.branches.map((b) => {
              const active = b.id === branch?.id;
              return (
                <DropdownMenuItem key={b.id} onSelect={() => select(m.tenantId, b.id)} aria-current={active ? 'true' : undefined}>
                  <span className="flex-1 truncate">{b.name}</span>
                  {active && <Check className="text-primary" aria-hidden="true" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate('/onboarding')}>
          <Plus aria-hidden="true" />
          {t('shell.addCarWash')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
