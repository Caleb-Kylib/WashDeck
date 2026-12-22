import { Hammer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { EmptyState } from './EmptyState';
import { PageHeader } from './PageHeader';

/** Stand-in for screens scheduled in a later delivery step. Routing and guards are real. */
export function PlaceholderPage({ titleKey, step }: { titleKey: string; step: number }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeader title={t(titleKey)} />
      <Card>
        <EmptyState icon={Hammer} title={t(titleKey)} description={`${t('placeholder.body', { step })} ${t('placeholder.next')}`} />
      </Card>
    </div>
  );
}
