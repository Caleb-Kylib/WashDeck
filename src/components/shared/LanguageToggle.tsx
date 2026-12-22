import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useUiStore } from '@/lib/stores/ui';
import { cn } from '@/lib/utils';
import type { Language } from '@/core/models';

/** EN / SW segmented toggle. Persists via the UI store, which drives i18next. */
export function LanguageToggle({ className }: { className?: string }) {
  const { t } = useTranslation();
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <Languages className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      <ToggleGroup
        type="single"
        value={language}
        onValueChange={(v) => v && setLanguage(v as Language)}
        aria-label={t('shell.language')}
      >
        <ToggleGroupItem value="en" aria-label="English" className="px-2.5">
          EN
        </ToggleGroupItem>
        <ToggleGroupItem value="sw" aria-label="Kiswahili" className="px-2.5">
          SW
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
