import { useState } from 'react';
import { Bell, BellOff, CalendarDays, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { normalizePlate } from '@/core/plate';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState } from '@/components/shared/EmptyState';
import { useUiStore, type DateRangePreset } from '@/lib/stores/ui';

/** Plate search. Submits to the entries list, which every tenant role can open. */
export function SearchBox() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  return (
    <form
      role="search"
      className="relative w-full max-w-sm"
      onSubmit={(e) => {
        e.preventDefault();
        const plate = normalizePlate(q);
        if (plate) navigate(`/app/entries?q=${encodeURIComponent(plate)}`);
      }}
    >
      <label htmlFor="global-search" className="sr-only">
        {t('shell.searchLabel')}
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input
        id="global-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t('shell.searchPlaceholder')}
        className="pl-9 uppercase placeholder:normal-case"
        autoComplete="off"
      />
    </form>
  );
}

const RANGES: DateRangePreset[] = ['today', 'yesterday', 'last7', 'thisMonth'];

export function DateRangeSelect() {
  const { t } = useTranslation();
  const value = useUiStore((s) => s.dateRange);
  const setValue = useUiStore((s) => s.setDateRange);
  return (
    <Select value={value} onValueChange={(v) => setValue(v as DateRangePreset)}>
      <SelectTrigger className="w-44" aria-label={t('shell.dateRange')}>
        <span className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        {RANGES.map((r) => (
          <SelectItem key={r} value={r}>
            {t(`shell.range.${r}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Notifications dropdown. Alerts (mismatches, pending closings) are wired in later steps. */
export function NotificationsMenu() {
  const { t } = useTranslation();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('shell.notifications')}>
          <Bell className="!size-5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <EmptyState
          icon={BellOff}
          title={t('shell.noNotificationsTitle')}
          description={t('shell.noNotificationsBody')}
          className="py-6"
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
