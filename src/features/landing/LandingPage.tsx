import { type LucideIcon } from 'lucide-react';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Calculator,
  Camera,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileClock,
  Gauge,
  LockKeyhole,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
  Users,
  WalletCards,
  WifiOff,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MoneyText } from '@/components/shared/MoneyText';
import { PLAN_ORDER, PLANS } from '@/core/plans';
import { useDocumentMetadata } from '@/lib/hooks/useDocumentMetadata';
import { useSessionStore } from '@/lib/stores/session';
import { cn } from '@/lib/utils';
import DashboardPreview from './DashboardPreview';
import DeferredLeadForm from './DeferredLeadForm';
import { Reveal } from './LandingMotion';
import MarketingFooter from './MarketingFooter';
import MarketingHeader from './MarketingHeader';
import { whatsAppUrl } from './contact';

/** Public, unguarded marketing page at "/". */
export default function LandingPage() {
  const { t } = useTranslation();
  useDocumentMetadata({ title: t('landing.meta.title'), description: t('landing.meta.description'), path: '/' });
  // Token presence is only a fast UI hint. The protected /app route validates it.
  const signedIn = useSessionStore((state) => Boolean(state.token));

  return (
    <div className="min-h-dvh overflow-x-hidden bg-background">
      <a
        href="#main"
        className="sr-only z-[60] rounded-control bg-primary px-4 py-3 text-primary-foreground focus:fixed focus:left-4 focus:top-4 focus:not-sr-only"
      >
        {t('shell.skipToContent')}
      </a>
      <MarketingHeader signedIn={signedIn} />
      <main id="main">
        <Hero />
        <ProblemSection />
        <HowItWorks />
        <Features />
        <Audience />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <MarketingFooter signedIn={signedIn} />
    </div>
  );
}

function Hero() {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));
  const proofs = [
    { key: 'offline', icon: WifiOff, tone: 'bg-secondary text-secondary-foreground' },
    { key: 'mpesa', icon: Smartphone, tone: 'bg-success-soft text-success-text' },
    { key: 'setup', icon: Sparkles, tone: 'bg-warning-soft text-warning-text' },
  ] as const;

  return (
    <section aria-labelledby="hero-title" className="landing-mesh relative overflow-hidden">
      <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_82%)]" />
      <div aria-hidden="true" className="landing-float absolute -left-20 top-28 h-52 w-52 rounded-full bg-primary/15 blur-3xl" />
      <div aria-hidden="true" className="landing-float-delayed absolute -right-24 top-20 h-64 w-64 rounded-full bg-warning/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 lg:grid-cols-[.95fr_1.05fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="space-y-7">
          <Reveal direction="left">
            <Badge className="border-primary/15 bg-card/85 px-3 py-1.5 text-sm text-primary shadow-sm backdrop-blur" variant="outline">
              <span className="mr-1.5 h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              {t('landing.hero.eyebrow')}
            </Badge>
          </Reveal>

          <Reveal direction="left" delay={70}>
            <h1 id="hero-title" className="max-w-2xl text-4xl font-black leading-[1.03] tracking-[-0.04em] sm:text-5xl lg:text-[4rem]">
              {t('landing.hero.title')}
            </h1>
          </Reveal>

          <Reveal direction="left" delay={140}>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t('landing.hero.body')}</p>
          </Reveal>

          <Reveal direction="left" delay={210} className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="group shadow-lg shadow-primary/15">
              <a href="#get-started">
                {t('landing.hero.primaryCta')}
                <ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-success/30 bg-card/70 text-success-text backdrop-blur hover:bg-success-soft">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                {t('landing.hero.whatsappCta')}
              </a>
            </Button>
          </Reveal>

          <Reveal direction="left" delay={280}>
            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-soft text-success-text">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {t('landing.hero.note')}
            </p>
          </Reveal>

          <Reveal direction="left" delay={340}>
            <ul className="flex flex-wrap gap-2.5" aria-label={t('landing.hero.proofsLabel')}>
              {proofs.map(({ key, icon: Icon, tone }) => (
                <li key={key} className={cn('inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold shadow-sm', tone)}>
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(`landing.hero.proofs.${key}`)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <DashboardPreview />
      </div>

      <div className="relative border-y border-primary/10 bg-card/60 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y px-4 sm:grid-cols-4 sm:divide-y-0 lg:px-8">
          {([
            ['0', 'landing.hero.stats.washers'],
            ['3', 'landing.hero.stats.roles'],
            ['2', 'landing.hero.stats.languages'],
            ['24/7', 'landing.hero.stats.offline'],
          ] as const).map(([value, key], index) => (
            <Reveal key={key} delay={index * 70} className="flex min-h-20 items-center justify-center gap-3 px-3 py-4 text-center sm:min-h-24">
              <span className="tabular text-xl font-black text-primary sm:text-2xl">{value}</span>
              <span className="max-w-28 text-xs font-medium leading-snug text-muted-foreground">{t(key)}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  align = 'center',
  inverse = false,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  inverse?: boolean;
}) {
  return (
    <div className={cn('space-y-3', align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl')}>
      {eyebrow && (
        <p className={cn('text-xs font-black uppercase tracking-[0.18em]', inverse ? 'text-warning' : 'text-primary')}>{eyebrow}</p>
      )}
      <h2 id={id} className={cn('text-3xl font-black tracking-[-0.03em] sm:text-4xl', inverse && 'text-background')}>
        {title}
      </h2>
      {subtitle && <p className={cn('leading-relaxed', inverse ? 'text-background/65' : 'text-muted-foreground')}>{subtitle}</p>}
    </div>
  );
}

const PROBLEMS: { key: 'totals' | 'mpesa' | 'commissions'; icon: LucideIcon; tone: string; number: string }[] = [
  { key: 'totals', icon: Calculator, tone: 'border-warning/25 bg-warning-soft text-warning-text', number: '01' },
  { key: 'mpesa', icon: ReceiptText, tone: 'border-danger/25 bg-danger-soft text-danger-text', number: '02' },
  { key: 'commissions', icon: WalletCards, tone: 'border-primary/25 bg-secondary text-secondary-foreground', number: '03' },
];

function ProblemSection() {
  const { t } = useTranslation();
  return (
    <section id="problem" aria-labelledby="problem-title" className="scroll-mt-32 bg-foreground py-16 text-background lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[.72fr_1.28fr] lg:gap-16 lg:px-8">
        <Reveal direction="left" className="lg:sticky lg:top-36 lg:self-start">
          <SectionHeading
            id="problem-title"
            align="left"
            inverse
            eyebrow={t('landing.problem.eyebrow')}
            title={t('landing.problem.title')}
            subtitle={t('landing.problem.body')}
          />
          <div className="mt-7 h-1 w-24 rounded-full bg-gradient-to-r from-warning via-danger to-primary" aria-hidden="true" />
        </Reveal>

        <ul className="space-y-4">
          {PROBLEMS.map(({ key, icon: Icon, tone, number }, index) => (
            <li key={key}>
              <Reveal direction="right" delay={index * 90}>
                <div className="group grid gap-4 rounded-card border border-background/10 bg-background/[0.06] p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-background/[0.1] hover:shadow-xl sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-control border', tone)}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-background">{t(`landing.problem.items.${key}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-background/60">{t(`landing.problem.items.${key}.body`)}</p>
                  </div>
                  <span className="tabular text-3xl font-black text-background/10 transition-colors group-hover:text-background/25">{number}</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS: { key: 'book' | 'enter' | 'review'; icon: LucideIcon; tone: string }[] = [
  { key: 'book', icon: BookOpen, tone: 'from-warning/25 to-warning-soft text-warning-text' },
  { key: 'enter', icon: ClipboardCheck, tone: 'from-primary/20 to-secondary text-secondary-foreground' },
  { key: 'review', icon: Smartphone, tone: 'from-success/20 to-success-soft text-success-text' },
];

function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="landing-mesh scroll-mt-32 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Reveal>
          <SectionHeading id="how-title" title={t('landing.how.title')} subtitle={t('landing.how.subtitle')} />
        </Reveal>

        <ol className="relative mt-12 grid gap-5 md:grid-cols-3">
          <span aria-hidden="true" className="absolute left-[16.6%] right-[16.6%] top-11 hidden h-0.5 bg-gradient-to-r from-warning via-primary to-success md:block" />
          {STEPS.map(({ key, icon: Icon, tone }, index) => (
            <li key={key} className="relative">
              <Reveal delay={index * 120} className="h-full">
                <div className="landing-card-shine group h-full rounded-card border bg-card/90 p-6 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                  <div className="relative z-10 mb-5 flex items-center justify-between">
                    <span className={cn('flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br', tone)}>
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <span className="tabular text-4xl font-black text-muted/80">0{index + 1}</span>
                  </div>
                  <h3 className="text-lg font-bold">{t(`landing.how.steps.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.how.steps.${key}.body`)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const FEATURES: {
  key: 'commissions' | 'reconcile' | 'whatsapp' | 'photo' | 'audit' | 'offline';
  icon: LucideIcon;
  tone: string;
  layout: string;
}[] = [
  { key: 'reconcile', icon: ArrowLeftRight, tone: 'from-success/20 via-success-soft to-card text-success-text', layout: 'lg:col-span-2' },
  { key: 'commissions', icon: Users, tone: 'from-primary/20 via-secondary to-card text-secondary-foreground', layout: '' },
  { key: 'whatsapp', icon: MessageCircle, tone: 'from-success/15 via-card to-card text-success-text', layout: '' },
  { key: 'photo', icon: Camera, tone: 'from-warning/20 via-warning-soft to-card text-warning-text', layout: 'lg:col-span-2' },
  { key: 'audit', icon: FileClock, tone: 'from-danger/15 via-danger-soft to-card text-danger-text', layout: '' },
  { key: 'offline', icon: WifiOff, tone: 'from-primary/20 via-secondary to-card text-secondary-foreground', layout: 'lg:col-span-2' },
];

function Features() {
  const { t } = useTranslation();
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-32 border-y bg-card py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Reveal>
          <SectionHeading
            id="features-title"
            eyebrow={t('landing.features.eyebrow')}
            title={t('landing.features.title')}
            subtitle={t('landing.features.subtitle')}
          />
        </Reveal>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ key, icon: Icon, tone, layout }, index) => (
            <li key={key} className={layout}>
              <Reveal delay={(index % 3) * 90} className="h-full">
                <Card className={cn('group h-full overflow-hidden bg-gradient-to-br p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl', tone)}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-current/15 bg-card/65 shadow-sm backdrop-blur transition-transform duration-300 group-hover:rotate-3 group-hover:scale-110">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <ArrowRight className="h-5 w-5 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-70" aria-hidden="true" />
                  </div>
                  <h3 className="mt-8 text-xl font-bold text-foreground">{t(`landing.features.items.${key}.title`)}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{t(`landing.features.items.${key}.body`)}</p>
                  {key === 'reconcile' && (
                    <div className="mt-6 grid grid-cols-3 gap-2" aria-hidden="true">
                      {[
                        ['38', 'bg-success-soft text-success-text'],
                        ['3', 'bg-warning-soft text-warning-text'],
                        ['1', 'bg-danger-soft text-danger-text'],
                      ].map(([value, color]) => (
                        <span key={value} className={cn('rounded-control px-3 py-2 text-center text-sm font-black', color)}>{value}</span>
                      ))}
                    </div>
                  )}
                </Card>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const AUDIENCES: { key: 'owner' | 'manager' | 'clerk'; icon: LucideIcon; tone: string }[] = [
  { key: 'owner', icon: ShieldCheck, tone: 'bg-warning text-warning-foreground' },
  { key: 'manager', icon: Gauge, tone: 'bg-success text-success-foreground' },
  { key: 'clerk', icon: UserRound, tone: 'bg-primary text-primary-foreground' },
];

function Audience() {
  const { t } = useTranslation();
  return (
    <section id="audience" aria-labelledby="audience-title" className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-hover to-foreground py-16 text-primary-foreground lg:py-24">
      <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-15" />
      <div aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-warning/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[.75fr_1.25fr] lg:items-center lg:gap-16 lg:px-8">
        <Reveal direction="left">
          <SectionHeading
            id="audience-title"
            align="left"
            inverse
            eyebrow={t('landing.audience.eyebrow')}
            title={t('landing.audience.title')}
            subtitle={t('landing.audience.body')}
          />
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-2 text-xs font-semibold">
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            {t('landing.audience.permissions')}
          </p>
        </Reveal>

        <ul className="grid gap-4 sm:grid-cols-3">
          {AUDIENCES.map(({ key, icon: Icon, tone }, index) => (
            <li key={key}>
              <Reveal direction="right" delay={index * 100} className="h-full">
                <div className="h-full rounded-card border border-primary-foreground/15 bg-primary-foreground/10 p-5 backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:bg-primary-foreground/15 hover:shadow-2xl">
                  <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl shadow-lg', tone)}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-7 text-lg font-bold">{t(`landing.audience.items.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-primary-foreground/65">{t(`landing.audience.items.${key}.body`)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Pricing() {
  const { t } = useTranslation();
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="landing-mesh scroll-mt-32 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Reveal>
          <SectionHeading id="pricing-title" eyebrow={t('landing.pricing.eyebrow')} title={t('landing.pricing.title')} subtitle={t('landing.pricing.subtitle')} />
        </Reveal>

        <ul className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
          {PLAN_ORDER.map((plan, index) => {
            const definition = PLANS[plan];
            const previous = index > 0 ? PLAN_ORDER[index - 1]! : null;
            const features = previous
              ? definition.features.filter((feature) => !PLANS[previous].features.includes(feature))
              : definition.features;
            const popular = plan === 'pro';
            const name = t(`plans.names.${plan}`);
            const accent = index === 0 ? 'from-muted to-card' : index === 1 ? 'from-secondary to-card' : 'from-warning-soft to-card';

            return (
              <li key={plan} className={cn(popular && 'lg:-my-4')}>
                <Reveal delay={index * 100} className="h-full">
                  <Card className={cn('relative flex h-full flex-col overflow-hidden bg-gradient-to-b p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl', accent, popular && 'border-2 border-primary shadow-xl lg:py-10')}>
                    {popular && (
                      <span className="absolute right-0 top-0 rounded-bl-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">
                        {t('landing.pricing.popular')}
                      </span>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-bold">{name}</h3>
                      <span className={cn('h-3 w-3 rounded-full', index === 0 ? 'bg-muted-foreground' : index === 1 ? 'bg-primary' : 'bg-warning')} aria-hidden="true" />
                    </div>
                    <div className="mt-6">
                      <MoneyText amount={definition.priceKes} className="text-4xl font-black tracking-tight" />
                      <span className="ml-1 text-sm text-muted-foreground">{t('landing.pricing.perMonth')}</span>
                      <p className="mt-3 inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-success-text">
                        {t('landing.pricing.firstMonth')}
                      </p>
                      <p className="mt-3 text-sm text-muted-foreground">{t('plans.branchLimit', { count: definition.branchLimit })}</p>
                    </div>
                    <div className="mt-6 flex-1 space-y-3 border-t pt-5">
                      {previous && <p className="text-sm font-semibold">{t('landing.pricing.everythingIn', { plan: t(`plans.names.${previous}`) })}</p>}
                      <ul className="space-y-3">
                        {features.map((feature) => (
                          <li key={feature} className="flex gap-2.5 text-sm">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-text">
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                            {t(`plans.features.${feature}`)}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button asChild size="lg" variant={popular ? 'default' : 'outline'} className="mt-7 w-full group">
                      <a href="#get-started">
                        {t('landing.pricing.choose', { plan: name })}
                        <ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </a>
                    </Button>
                  </Card>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const FAQS = ['paper', 'washers', 'offline', 'mpesa', 'pricing', 'branches'] as const;

function Faq() {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-32 border-y bg-card py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[.72fr_1.28fr] lg:gap-16 lg:px-8">
        <Reveal direction="left" className="lg:sticky lg:top-36 lg:self-start">
          <SectionHeading id="faq-title" align="left" eyebrow={t('landing.faq.eyebrow')} title={t('landing.faq.title')} subtitle={t('landing.faq.subtitle')} />
          <Button asChild variant="outline" className="mt-6 border-success/30 text-success-text hover:bg-success-soft">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" />
              {t('landing.faq.ask')}
            </a>
          </Button>
        </Reveal>

        <Reveal direction="right">
          <div className="divide-y rounded-card border bg-background px-4 shadow-sm sm:px-6">
            {FAQS.map((key, index) => (
              <details key={key} className="group">
                <summary className="flex min-h-20 cursor-pointer list-none items-center gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  <span className="tabular text-xs font-black text-primary">0{index + 1}</span>
                  <span className="flex-1 font-bold">{t(`landing.faq.items.${key}.question`)}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-muted transition-colors group-open:bg-primary group-open:text-primary-foreground">
                    <ChevronDown className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                  </span>
                </summary>
                <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-open:grid-rows-[1fr]">
                  <p className="overflow-hidden pb-5 pl-8 pr-12 text-sm leading-relaxed text-muted-foreground">{t(`landing.faq.items.${key}.answer`)}</p>
                </div>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCta() {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));
  return (
    <section id="get-started" aria-labelledby="cta-title" className="scroll-mt-32 bg-background py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-primary via-primary-hover to-foreground p-1 shadow-2xl">
          <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-15" />
          <div aria-hidden="true" className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-warning/25 blur-3xl" />
          <div className="relative grid items-center gap-8 rounded-[1.25rem] bg-primary-foreground/[0.04] p-6 text-primary-foreground lg:grid-cols-[.78fr_1.22fr] lg:gap-12 lg:p-10">
            <Reveal direction="left" className="space-y-5">
              <Badge className="border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground" variant="outline">
                {t('landing.pricing.firstMonth')}
              </Badge>
              <h2 id="cta-title" className="text-3xl font-black tracking-[-0.03em] sm:text-4xl">{t('landing.cta.title')}</h2>
              <p className="max-w-xl leading-relaxed text-primary-foreground/70">{t('landing.cta.body')}</p>
              <ul className="space-y-2 text-sm text-primary-foreground/80">
                {(['setup', 'card', 'support'] as const).map((key) => (
                  <li key={key} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-warning" aria-hidden="true" />
                    {t(`landing.cta.proofs.${key}`)}
                  </li>
                ))}
              </ul>
              <Button asChild size="lg" variant="secondary">
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden="true" />
                  {t('landing.cta.whatsapp')}
                </a>
              </Button>
            </Reveal>
            <Reveal direction="right" delay={100}>
              <DeferredLeadForm />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
