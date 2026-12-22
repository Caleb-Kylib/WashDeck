import { Hammer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/EmptyState';
import type { SettingsSection } from '@/app/navigation';

/** Settings sections other than Language are built in step 7 (billing in step 8). */
export default function SettingsSectionPlaceholder({ section }: { section: SettingsSection['key'] }) {
  const { t } = useTranslation();
  const step = section === 'billing' ? 8 : 7;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t(`settings.sections.${section}`)}</CardTitle>
      </CardHeader>
      <EmptyState icon={Hammer} title={t(`settings.sections.${section}`)} description={t('placeholder.body', { step })} />
    </Card>
  );
}
