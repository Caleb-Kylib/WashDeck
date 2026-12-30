import type { CSSProperties } from 'react';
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
  type LucideIcon,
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
import Walkthrough from './Walkthrough';
import { whatsAppUrl } from './contact';
import { TONE_CYCLE, TONE_STYLES, type Tone } from './landingTones';

/** Public, unguarded marketing page at "/". Uses its own colour theme (see .landing-theme). */
export default function LandingPage() {
  const { t } = useTranslation();
  useDocumentMetadata({ title: t('landing.meta.title'), description: t('landing.meta.description'), path: '/' });
  // Token presence is only a fast UI hint. The protected /app route validates it.
  const signedIn = useSessionStore((state) => Boolean(state.token));

  return (
    <div className="landing-theme min-h-dvh overflow-x-hidden bg-background text-foreground">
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
        <Walkthrough />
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

const BUBBLES = [
  { left: '4%', size: 18, duration: 13, delay: 0 },
  { left: '12%', size: 34, duration: 17, delay: 3 },
  { left: '24%', size: 12, duration: 11, delay: 6 },
  { left: '38%', size: 24, duration: 15, delay: 1.5 },
  { left: '52%', size: 16, duration: 12, delay: 8 },
  { left: '63%', size: 40, duration: 19, delay: 4 },
  { left: '76%', size: 20, duration: 14, delay: 9 },
  { left: '87%', size: 28, duration: 16, delay: 2 },
  { left: '95%', size: 14, duration: 12, delay: 6.5 },
];

function Bubbles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {BUBBLES.map((bubble, i) => (
        <span
          key={i}
          className="landing-bubble"
          style={
            {
              left: bubble.left,
              width: bubble.size,
              height: bubble.size,
              '--bubble-duration': `${bubble.duration}s`,
              '--bubble-delay': `${bubble.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Hero() {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));
  const proofs: { key: 'offline' | 'mpesa' | 'setup'; icon: LucideIcon; tone: Tone }[] = [
    { key: 'offline', icon: WifiOff, tone: 'sky' },
    { key: 'mpesa', icon: Smartphone, tone: 'lime' },
    { key: 'setup', icon: Sparkles, tone: 'sun' },
  ];
  const stats: { value: string; key: string; tone: Tone }[] = [
    { value: '0', key: 'landing.hero.stats.washers', tone: 'violet' },
    { value: '3', key: 'landing.hero.stats.roles', tone: 'sky' },
    { value: '2', key: 'landing.hero.stats.languages', tone: 'coral' },
    { value: '24/7', key: 'landing.hero.stats.offline', tone: 'lime' },
  ];

  return (
    <section aria-labelledby="hero-title" className="landing-mesh-vivid relative overflow-hidden">
      <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_82%)]" />
      <Bubbles />
      <div aria-hidden="true" className="landing-float absolute -left-20 top-28 h-56 w-56 rounded-full bg-brand-violet/20 blur-3xl" />
      <div aria-hidden="true" className="landing-float-delayed absolute -right-24 top-16 h-64 w-64 rounded-full bg-brand-sun/25 blur-3xl" />
      <div aria-hidden="true" className="landing-float absolute bottom-10 left-1/3 h-48 w-48 rounded-full bg-brand-coral/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 lg:grid-cols-[.95fr_1.05fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="space-y-7">
          <Reveal direction="left">
            <Badge className="border-brand-violet/25 bg-card/85 px-3 py-1.5 text-sm text-brand-violet-text shadow-sm backdrop-blur" variant="outline">
              <span className="mr-1.5 h-2 w-2 rounded-full bg-brand-coral" aria-hidden="true" />
              {t('landing.hero.eyebrow')}
            </Badge>
          </Reveal>

          <Reveal direction="left" delay={70}>
            <h1 id="hero-title" className="max-w-2xl text-4xl font-black leading-[1.03] tracking-[-0.04em] sm:text-5xl lg:text-[4rem]">
              {t('landing.hero.title')}
            </h1>
            <span
              aria-hidden="true"
              className="landing-gradient-pan mt-5 block h-2 w-44 rounded-full bg-gradient-to-r from-brand-violet via-brand-coral to-brand-sun"
            />
          </Reveal>

          <Reveal direction="left" delay={140}>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t('landing.hero.body')}</p>
          </Reveal>

          <Reveal direction="left" delay={210} className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="group shadow-lg shadow-primary/25">
              <a href="#get-started">
                {t('landing.hero.primaryCta')}
                <ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-brand-lime/40 bg-card/80 text-brand-lime-text backdrop-blur hover:bg-brand-lime-soft hover:text-brand-lime-text"
            >
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                {t('landing.hero.whatsappCta')}
              </a>
            </Button>
          </Reveal>

          <Reveal direction="left" delay={260}>
            <a
              href="#walkthrough"
              className="group inline-flex items-center gap-2 rounded-full border border-brand-sky/30 bg-card/70 px-4 py-2 text-sm font-semibold text-brand-sky-text backdrop-blur transition-colors hover:bg-brand-sky-soft"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t('landing.hero.guideLink')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
          </Reveal>

          <Reveal direction="left" delay={320}>
            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-lime-soft text-brand-lime-text">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {t('landing.hero.note')}
            </p>
          </Reveal>

          <Reveal direction="left" delay={380}>
            <ul className="flex flex-wrap gap-2.5" aria-label={t('landing.hero.proofsLabel')}>
              {proofs.map(({ key, icon: Icon, tone }) => (
                <li
                  key={key}
                  className={cn('inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold shadow-sm', TONE_STYLES[tone].soft, TONE_STYLES[tone].text)}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(`landing.hero.proofs.${key}`)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <DashboardPreview />
      </div>

      <div className="relative border-y border-brand-violet/15 bg-card/70 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y px-4 sm:grid-cols-4 sm:divide-y-0 lg:px-8">
          {stats.map(({ value, key, tone }, index) => (
            <Reveal key={key} delay={index * 70} className="flex min-h-20 items-center justify-center gap-3 px-3 py-4 text-center sm:min-h-24">
              <span className={cn('tabular text-2xl font-black sm:text-3xl', TONE_STYLES[tone].text)}>{value}</span>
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
        <p className={cn('text-xs font-black uppercase tracking-[0.18em]', inverse ? 'text-brand-sun' : 'text-brand-violet-text')}>{eyebrow}</p>
      )}
      <h2 id={id} className={cn('text-3xl font-black tracking-[-0.03em] sm:text-4xl', inverse && 'text-brand-ink-foreground')}>
        {title}
      </h2>
      {subtitle && (
        <p className={cn('leading-relaxed', inverse ? 'text-brand-ink-foreground/70' : 'text-muted-foreground')}>{subtitle}</p>
      )}
    </div>
  );
}

const PROBLEMS: { key: 'totals' | 'mpesa' | 'commissions'; icon: LucideIcon; tone: Tone; number: string }[] = [
  { key: 'totals', icon: Calculator, tone: 'sun', number: '01' },
  { key: 'mpesa', icon: ReceiptText, tone: 'coral', number: '02' },
  { key: 'commissions', icon: WalletCards, tone: 'violet', number: '03' },
];

function ProblemSection() {
  const { t } = useTranslation();
  return (
    <section id="problem" aria-labelledby="problem-title" className="relative scroll-mt-32 overflow-hidden bg-brand-ink py-16 text-brand-ink-foreground lg:py-24">
      <div aria-hidden="true" className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-coral/20 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-brand-violet/25 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[.72fr_1.28fr] lg:gap-16 lg:px-8">
        <Reveal direction="left" className="lg:sticky lg:top-36 lg:self-start">
          <SectionHeading
            id="problem-title"
            align="left"
            inverse
            eyebrow={t('landing.problem.eyebrow')}
            title={t('landing.problem.title')}
            subtitle={t('landing.problem.body')}
          />
          <div className="landing-gradient-pan mt-7 h-1.5 w-28 rounded-full bg-gradient-to-r from-brand-sun via-brand-coral to-brand-violet" aria-hidden="true" />
        </Reveal>

        <ul className="space-y-4">
          {PROBLEMS.map(({ key, icon: Icon, tone, number }, index) => (
            <li key={key}>
              <Reveal direction="right" delay={index * 90}>
                <div className="group grid gap-4 rounded-card border border-brand-ink-foreground/10 bg-brand-ink-foreground/[0.06] p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-brand-ink-foreground/[0.1] hover:shadow-xl sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6">
                  <span className={cn('flex h-12 w-12 items-center justify-center rounded-control text-brand-ink', TONE_STYLES[tone].fill)}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{t(`landing.problem.items.${key}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-brand-ink-foreground/65">{t(`landing.problem.items.${key}.body`)}</p>
                  </div>
                  <span className="tabular text-3xl font-black text-brand-ink-foreground/10 transition-colors group-hover:text-brand-ink-foreground/30">
                    {number}
                  </span>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS: { key: 'book' | 'enter' | 'review'; icon: LucideIcon; tone: Tone }[] = [
  { key: 'book', icon: BookOpen, tone: 'sun' },
  { key: 'enter', icon: ClipboardCheck, tone: 'sky' },
  { key: 'review', icon: Smartphone, tone: 'lime' },
];

function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-32 bg-card py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Reveal>
          <SectionHeading id="how-title" eyebrow={t('landing.how.eyebrow')} title={t('landing.how.title')} subtitle={t('landing.how.subtitle')} />
        </Reveal>

        <ol className="relative mt-12 grid gap-5 md:grid-cols-3">
          <span
            aria-hidden="true"
            className="landing-gradient-pan absolute left-[16.6%] right-[16.6%] top-[3.25rem] hidden h-1 rounded-full bg-gradient-to-r from-brand-sun via-brand-sky to-brand-lime md:block"
          />
          {STEPS.map(({ key, icon: Icon, tone }, index) => (
            <li key={key} className="relative">
              <Reveal delay={index * 120} className="h-full">
                <div
                  className={cn(
                    'landing-card-shine group h-full rounded-card border bg-gradient-to-b to-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl',
                    TONE_STYLES[tone].from,
                  )}
                >
                  <div className="relative z-10 mb-5 flex items-center justify-between">
                    <span className={cn('flex h-14 w-14 items-center justify-center rounded-2xl text-brand-ink shadow-lg', TONE_STYLES[tone].fill)}>
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <span className={cn('tabular text-4xl font-black opacity-30', TONE_STYLES[tone].text)}>0{index + 1}</span>
                  </div>
                  <h3 className="text-lg font-bold">{t(`landing.how.steps.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.how.steps.${key}.body`)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal delay={360} className="mt-10 flex justify-center">
          <Button asChild size="lg" variant="outline" className="group border-primary/30">
            <a href="#walkthrough">
              {t('landing.how.guideCta')}
              <ArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

const FEATURES: {
  key: 'commissions' | 'reconcile' | 'whatsapp' | 'photo' | 'audit' | 'offline';
  icon: LucideIcon;
  tone: Tone;
  layout: string;
}[] = [
  { key: 'reconcile', icon: ArrowLeftRight, tone: 'lime', layout: 'lg:col-span-2' },
  { key: 'commissions', icon: Users, tone: 'violet', layout: '' },
  { key: 'whatsapp', icon: MessageCircle, tone: 'aqua', layout: '' },
  { key: 'photo', icon: Camera, tone: 'sun', layout: 'lg:col-span-2' },
  { key: 'audit', icon: FileClock, tone: 'coral', layout: '' },
  { key: 'offline', icon: WifiOff, tone: 'sky', layout: 'lg:col-span-2' },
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
                <Card
                  className={cn(
                    'group h-full overflow-hidden bg-gradient-to-br via-card to-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl',
                    TONE_STYLES[tone].from,
                    TONE_STYLES[tone].border,
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-2xl text-brand-ink shadow-md transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110',
                        TONE_STYLES[tone].fill,
                      )}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className={cn('h-5 w-5 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-80', TONE_STYLES[tone].text)}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-8 text-xl font-bold">{t(`landing.features.items.${key}.title`)}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{t(`landing.features.items.${key}.body`)}</p>
                  {key === 'reconcile' && (
                    <div className="mt-6 grid grid-cols-3 gap-2" aria-hidden="true">
                      {[
                        ['38', 'bg-success-soft text-success-text'],
                        ['3', 'bg-warning-soft text-warning-text'],
                        ['1', 'bg-danger-soft text-danger-text'],
                      ].map(([value, color]) => (
                        <span key={value} className={cn('rounded-control px-3 py-2 text-center text-sm font-black', color)}>
                          {value}
                        </span>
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

const AUDIENCES: { key: 'owner' | 'manager' | 'clerk'; icon: LucideIcon; tone: Tone }[] = [
  { key: 'owner', icon: ShieldCheck, tone: 'sun' },
  { key: 'manager', icon: Gauge, tone: 'lime' },
  { key: 'clerk', icon: UserRound, tone: 'sky' },
];

function Audience() {
  const { t } = useTranslation();
  return (
    <section id="audience" aria-labelledby="audience-title" className="relative overflow-hidden bg-brand-ink py-16 text-brand-ink-foreground lg:py-24">
      <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-10" />
      <div aria-hidden="true" className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand-violet/35 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-brand-sky/20 blur-3xl" />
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
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-brand-ink-foreground/20 bg-brand-ink-foreground/10 px-3 py-2 text-xs font-semibold">
            <LockKeyhole className="h-4 w-4 text-brand-sun" aria-hidden="true" />
            {t('landing.audience.permissions')}
          </p>
        </Reveal>

        <ul className="grid gap-4 sm:grid-cols-3">
          {AUDIENCES.map(({ key, icon: Icon, tone }, index) => (
            <li key={key}>
              <Reveal direction="right" delay={index * 100} className="h-full">
                <div className="h-full rounded-card border border-brand-ink-foreground/15 bg-brand-ink-foreground/[0.07] p-5 backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:bg-brand-ink-foreground/[0.12] hover:shadow-2xl">
                  <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl text-brand-ink shadow-lg', TONE_STYLES[tone].fill)}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-7 text-lg font-bold">{t(`landing.audience.items.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-ink-foreground/70">{t(`landing.audience.items.${key}.body`)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PLAN_TONES: Tone[] = ['sky', 'violet', 'coral'];

function Pricing() {
  const { t } = useTranslation();
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="landing-mesh-vivid scroll-mt-32 py-16 lg:py-24">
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
            const tone = TONE_STYLES[PLAN_TONES[index] ?? 'violet'];

            return (
              <li key={plan} className={cn(popular && 'lg:-my-4')}>
                <Reveal delay={index * 100} className="h-full">
                  <Card
                    className={cn(
                      'relative flex h-full flex-col overflow-hidden bg-gradient-to-b to-card p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl',
                      tone.from,
                      popular ? 'border-2 border-primary shadow-xl lg:py-10' : tone.border,
                    )}
                  >
                    <div aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-1.5', tone.fill)} />
                    {popular && (
                      <span className="absolute right-0 top-0 rounded-bl-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">
                        {t('landing.pricing.popular')}
                      </span>
                    )}
                    <div className="flex items-center gap-2">
                      <span className={cn('h-3 w-3 rounded-full', tone.fill)} aria-hidden="true" />
                      <h3 className="text-xl font-bold">{name}</h3>
                    </div>
                    <div className="mt-6">
                      <MoneyText amount={definition.priceKes} className="text-4xl font-black tracking-tight" />
                      <span className="ml-1 text-sm text-muted-foreground">{t('landing.pricing.perMonth')}</span>
                      <p className="mt-3 inline-flex rounded-full bg-brand-lime-soft px-3 py-1 text-xs font-bold text-brand-lime-text">
                        {t('landing.pricing.firstMonth')}
                      </p>
                      <p className="mt-3 text-sm text-muted-foreground">{t('plans.branchLimit', { count: definition.branchLimit })}</p>
                    </div>
                    <div className="mt-6 flex-1 space-y-3 border-t pt-5">
                      {previous && <p className="text-sm font-semibold">{t('landing.pricing.everythingIn', { plan: t(`plans.names.${previous}`) })}</p>}
                      <ul className="space-y-3">
                        {features.map((feature) => (
                          <li key={feature} className="flex gap-2.5 text-sm">
                            <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full', tone.soft, tone.text)}>
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                            {t(`plans.features.${feature}`)}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button asChild size="lg" variant={popular ? 'default' : 'outline'} className="group mt-7 w-full">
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
          <Button asChild variant="outline" className="mt-6 border-brand-lime/40 text-brand-lime-text hover:bg-brand-lime-soft hover:text-brand-lime-text">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" />
              {t('landing.faq.ask')}
            </a>
          </Button>
        </Reveal>

        <Reveal direction="right">
          <div className="divide-y rounded-card border bg-background px-4 shadow-sm sm:px-6">
            {FAQS.map((key, index) => {
              const tone = TONE_STYLES[TONE_CYCLE[index % TONE_CYCLE.length]!];
              return (
                <details key={key} className="group">
                  <summary className="flex min-h-20 cursor-pointer list-none items-center gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                    <span className={cn('tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black', tone.soft, tone.text)}>
                      0{index + 1}
                    </span>
                    <span className="flex-1 font-bold">{t(`landing.faq.items.${key}.question`)}</span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-muted transition-colors group-open:bg-primary group-open:text-primary-foreground">
                      <ChevronDown className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                    </span>
                  </summary>
                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-open:grid-rows-[1fr]">
                    <p className="overflow-hidden pb-5 pl-12 pr-12 text-sm leading-relaxed text-muted-foreground">{t(`landing.faq.items.${key}.answer`)}</p>
                  </div>
                </details>
              );
            })}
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
        {/* Animated gradient border around a dark panel. */}
        <div className="landing-gradient-pan rounded-[1.6rem] bg-gradient-to-r from-brand-violet via-brand-coral to-brand-sun p-[3px] shadow-2xl">
          <div className="relative overflow-hidden rounded-[1.45rem] bg-brand-ink text-brand-ink-foreground">
            <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-10" />
            <div aria-hidden="true" className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-violet/35 blur-3xl" />
            <div aria-hidden="true" className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-brand-coral/25 blur-3xl" />
            <div className="relative grid items-center gap-8 p-6 lg:grid-cols-[.78fr_1.22fr] lg:gap-12 lg:p-10">
              <Reveal direction="left" className="space-y-5">
                <Badge className="border-brand-sun/40 bg-brand-sun/15 text-brand-sun" variant="outline">
                  {t('landing.pricing.firstMonth')}
                </Badge>
                <h2 id="cta-title" className="text-3xl font-black tracking-[-0.03em] sm:text-4xl">
                  {t('landing.cta.title')}
                </h2>
                <p className="max-w-xl leading-relaxed text-brand-ink-foreground/75">{t('landing.cta.body')}</p>
                <ul className="space-y-2 text-sm text-brand-ink-foreground/85">
                  {(['setup', 'card', 'support'] as const).map((key) => (
                    <li key={key} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand-sun" aria-hidden="true" />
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
      </div>
    </section>
  );
}
