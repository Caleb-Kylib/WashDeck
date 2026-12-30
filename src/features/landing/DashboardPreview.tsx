import { useMemo, type CSSProperties } from 'react';
import { AlertTriangle, CheckCircle2, Cloud, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { formatMoney } from '@/core/money';
import { formatPercent } from '@/lib/formatters';
import { useUiStore } from '@/lib/stores/ui';
import { cn } from '@/lib/utils';
import { AnimatedNumber, Reveal } from './LandingMotion';

export default function DashboardPreview() {
  const { t } = useTranslation();
  const language = useUiStore((state) => state.language);
  const cash = 14_200;
  const mpesa = 17_200;
  const bars = useMemo(() => [38, 54, 46, 68, 58, 82, 74], []);
  const number = (value: number) => new Intl.NumberFormat(language === 'sw' ? 'sw-KE' : 'en-KE').format(Math.round(value));
  const money = (value: number) => formatMoney(Math.round(value));

  return (
    <Reveal direction="scale" delay={140} className="relative mx-auto w-full max-w-[590px]">
      <figure aria-label={t('landing.preview.label')} className="relative">
        <div aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-violet/30 via-brand-sky/20 to-brand-coral/25 blur-3xl" />

        <div className="landing-float absolute -left-3 top-16 z-20 hidden items-center gap-2 rounded-control border bg-card/95 px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur sm:flex">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success-soft text-success-text">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
          {t('landing.preview.matched')}
        </div>
        <div className="landing-float-delayed absolute -bottom-3 -right-2 z-20 hidden items-center gap-2 rounded-control border bg-card/95 px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur sm:flex">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <Cloud className="h-4 w-4" aria-hidden="true" />
          </span>
          {t('landing.preview.synced')}
        </div>

        <div className="rounded-[1.8rem] border-[8px] border-foreground/90 bg-foreground/90 p-1.5 shadow-2xl sm:rounded-[2.2rem] sm:border-[11px] sm:p-2">
          <div className="overflow-hidden rounded-[1.1rem] bg-background sm:rounded-[1.35rem]">
            <div className="flex items-center justify-between border-b bg-card px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-40" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-success" />
                </span>
                <div>
                  <p className="text-xs font-bold sm:text-sm">{t('landing.preview.branch')}</p>
                  <p className="hidden text-[10px] text-muted-foreground sm:block">{t('landing.preview.ownerView')}</p>
                </div>
              </div>
              <Badge variant="outline">{t('landing.preview.today')}</Badge>
            </div>

            <div className="space-y-4 p-3 sm:p-5">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                <Metric label={t('landing.preview.revenue')} tone="primary">
                  <AnimatedNumber value={cash + mpesa} format={money} />
                </Metric>
                <Metric label={t('landing.preview.cars')} tone="sun">
                  <AnimatedNumber value={42} format={number} />
                </Metric>
                <Metric label={t('landing.preview.cash')} tone="sky">
                  <AnimatedNumber value={cash} format={money} />
                </Metric>
                <Metric label={t('landing.preview.mpesa')} tone="success">
                  <AnimatedNumber value={mpesa} format={money} />
                </Metric>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1.4fr_.6fr]">
                <div className="rounded-control border bg-card p-3 sm:p-4">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-muted-foreground">{t('landing.preview.weeklyRevenue')}</p>
                      <p className="text-lg font-bold">{formatMoney(cash + mpesa)}</p>
                    </div>
                    <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-1 text-[11px] font-bold text-success-text">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatPercent(12.5, language, true)}
                    </span>
                  </div>
                  <Reveal className="flex h-24 items-end gap-1.5" delay={320} amount={0.3}>
                    {bars.map((height, index) => (
                      <span
                        key={index}
                        className={cn(
                          'landing-chart-bar flex-1 rounded-t-sm bg-gradient-to-t from-brand-violet/45 to-brand-sky/70',
                          index === bars.length - 2 && 'from-brand-violet to-brand-coral',
                        )}
                        style={{ height: `${height}%`, '--bar-delay': `${index * 65}ms` } as CSSProperties}
                      />
                    ))}
                  </Reveal>
                  <div className="mt-2 flex justify-between text-[9px] font-medium text-muted-foreground" aria-hidden="true">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                      <span key={`${day}-${index}`}>{day}</span>
                    ))}
                  </div>
                </div>

                <div className="rounded-control bg-gradient-to-b from-brand-coral-soft to-card p-3 sm:p-4">
                  <p className="text-[11px] font-semibold text-muted-foreground">{t('landing.preview.topWashers')}</p>
                  <ul className="mt-3 space-y-3">
                    {[
                      ['J', 'Juma', 12],
                      ['O', 'Otieno', 10],
                      ['W', 'Wanjiru', 9],
                    ].map(([initial, name, cars], index) => (
                      <li key={String(name)} className="flex items-center gap-2 text-xs">
                        <span
                          className={cn(
                            'flex h-7 w-7 items-center justify-center rounded-full font-bold text-brand-ink',
                            ['bg-brand-sun', 'bg-brand-sky', 'bg-brand-lime'][index],
                          )}
                        >
                          {initial}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
                        <span className="tabular text-muted-foreground">{cars}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-control border border-danger/30 bg-danger-soft p-3 text-danger-text">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold sm:text-sm">{t('landing.preview.alertTitle', { amount: formatMoney(800) })}</p>
                  <p className="mt-0.5 text-[11px] sm:text-xs">{t('landing.preview.alertBody')}</p>
                </div>
                <span className="hidden rounded-md bg-card px-2 py-1 text-[10px] font-bold sm:inline">{t('landing.preview.closeDay')}</span>
              </div>
            </div>
          </div>
        </div>
        <figcaption className="sr-only">{t('landing.preview.label')}</figcaption>
      </figure>
    </Reveal>
  );
}

function Metric({
  label,
  tone,
  children,
}: {
  label: string;
  tone: 'primary' | 'sun' | 'success' | 'sky';
  children: React.ReactNode;
}) {
  const tones = {
    primary: 'border-brand-violet/25 bg-brand-violet-soft text-brand-violet-text',
    sun: 'border-brand-sun/40 bg-brand-sun-soft text-brand-sun-text',
    success: 'border-success/20 bg-success-soft text-success-text',
    sky: 'border-brand-sky/30 bg-brand-sky-soft text-brand-sky-text',
  };
  return (
    <div className={cn('min-w-0 rounded-control border p-2.5 sm:p-3', tones[tone])}>
      <p className="truncate text-[10px] opacity-75 sm:text-[11px]">{label}</p>
      <p className="tabular mt-1 truncate text-xs font-extrabold sm:text-sm">{children}</p>
    </div>
  );
}
