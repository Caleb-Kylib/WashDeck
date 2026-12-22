import { useMemo } from 'react';
import { useAuth } from '@/features/auth/useAuth';
import { PLATFORM_NAV, TENANT_NAV, type NavItem, type ShellArea } from '../navigation';

/** Navigation items the current user may use in this area. */
export function useNavItems(area: ShellArea): NavItem[] {
  const { can } = useAuth();
  return useMemo(() => (area === 'platform' ? PLATFORM_NAV : TENANT_NAV).filter((i) => can(i.permission)), [area, can]);
}
