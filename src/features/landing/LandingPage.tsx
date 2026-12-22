import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Calculator,
  Camera,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronDown,
  ClipboardList,
  FileClock,
  Menu,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  UserRound,
  Users,
  WalletCards,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react';
import { formatMoney } from '@/core/money';
import { PLAN_ORDER, PLANS } from '@/core/plans';
import { formatNumber, formatPercent } from '@/lib/formatters';
import { useDocumentMetadata } from '@/lib/hooks/useDocumentMetadata';
import { useSessionStore } from '@/lib/stores/session';
import { useUiStore } from '@/lib/stores/ui';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { Logo } from '@/components/shared/Logo';
import { MoneyText } from '@/components/shared/MoneyText';
import DeferredLeadForm from './DeferredLeadForm';
import { whatsAppUrl } from './contact';

/** Public, unguarded marketing page at "/". */
export default function LandingPage() {
  const { t } = useTranslation();
  useDocumentMetadata({ title: t('landing.meta.title'), description: t('landing.meta.description'), path: '/' });
  // Token presence is a non-blocking hint. The protected /app route validates it.
  const signedIn = useSessionStore((state) => Boolean(state.token));

  return (
    <div className="min-h-dvh overflow-x-hidden bg-background">
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-primary px-4 py-3 text-primary-foreground focus:fixed focus:left-4 focus:top-4 focus:not-sr-only"
      >
        {t('shell.skipToContent')}
      </a>
      <Header signedIn={signedIn} />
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
      <Footer />
    </div>
  );
}

function Header({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: '#features', label: t('landing.nav.features') },
    { href: '#how-it-works', label: t('landing.nav.howItWorks') },
    { href: '#pricing', label: t('landing.nav.pricing') },
    { href: '#faq', label: t('landing.nav.faq') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 pt-safe backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 lg:px-8">
        <Link to="/" className="shrink-0 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>

        <nav aria-label={t('landing.nav.label')} className="hidden flex-1 justify-center lg:flex">
          <ul className="flex gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  className="inline-flex h-10 items-center rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  href={link.href}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <LanguageToggle className="hidden xl:flex" />
          {signedIn ? (
            <Button asChild>
              <Link to="/app">{t('landing.nav.dashboard')}</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/login">{t('landing.nav.login')}</Link>
              </Button>
              <Button asChild>
                <a href="#get-started">{t('landing.nav.startFree')}</a>
              </Button>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="ml-auto lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? t('common.close') : t('landing.nav.menu')}
          aria-expanded={menuOpen}
          aria-controls="mobile-marketing-nav"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>

      {menuOpen && (
        <nav id="mobile-marketing-nav" aria-label={t('landing.nav.label')} className="border-t bg-card px-4 pb-safe lg:hidden">
          <ul className="divide-y">
            {links.map((link) => (
              <li key={link.href}>
                <a className="flex min-h-touch items-center text-sm font-medium" href={link.href} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="space-y-3 border-t py-4">
            <LanguageToggle />
            <Button asChild className="w-full">
              <Link to={signedIn ? '/app' : '/login'} onClick={() => setMenuOpen(false)}>
                {signedIn ? t('landing.nav.dashboard') : t('landing.nav.login')}
              </Link>
            </Button>
            {!signedIn && (
              <Button asChild variant="outline" className="w-full">
                <a href="#get-started" onClick={() => setMenuOpen(false)}>
                  {t('landing.nav.startFree')}
                </a>
              </Button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));

  return (
    <section aria-labelledby="hero-title" className="relative">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[75%] bg-gradient-to-b from-secondary/70 to-transparent" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.02fr_.98fr] lg:gap-16 lg:px-8 lg:py-20">
        <div className="space-y-6">
          <Badge variant="secondary" className="px-3 py-1 text-sm">
            {t('landing.hero.eyebrow')}
          </Badge>
          <h1 id="hero-title" className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            {t('landing.hero.title')}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t('landing.hero.body')}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <a href="#get-started">
                {t('landing.hero.primaryCta')}
                <ArrowRight aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                {t('landing.hero.whatsappCta')}
              </a>
            </Button>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="h-4 w-4 shrink-0 text-success-text" aria-hidden="true" />
            {t('landing.hero.note')}
          </p>
        </div>
        <DashboardDevice />
      </div>
    </section>
  );
}

/** Device frame containing a compact version of the owner's dashboard. */
function DashboardDevice() {
  const { t } = useTranslation();
  const language = useUiStore((state) => state.language);
  const cash = 14_200;
  const mpesa = 17_200;
  const bars = [38, 54, 46, 68, 58, 82, 74];

  return (
    <figure aria-label={t('landing.preview.label')} className="relative mx-auto w-full max-w-[580px]">
      <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2.25rem] bg-primary/10 blur-2xl" />
      <div className="rounded-[1.6rem] border-[7px] border-foreground/90 bg-background p-2 shadow-2xl sm:rounded-[2rem] sm:border-[10px] sm:p-3">
        <div className="overflow-hidden rounded-[1rem] bg-background sm:rounded-[1.25rem]">
          <div className="flex items-center justify-between border-b bg-card px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              <span className="text-xs font-semibold sm:text-sm">{t('landing.preview.branch')}</span>
            </div>
            <Badge variant="outline">{t('landing.preview.today')}</Badge>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <DashboardStat label={t('landing.preview.revenue')} value={formatMoney(cash + mpesa)} />
              <DashboardStat label={t('landing.preview.cars')} value={formatNumber(42, language)} />
              <DashboardStat label={t('landing.preview.cash')} value={formatMoney(cash)} />
              <DashboardStat label={t('landing.preview.mpesa')} value={formatMoney(mpesa)} tone="success" />
            </div>

            <div className="grid gap-3 sm:grid-cols-[1.35fr_.65fr]">
              <div className="rounded-control border bg-card p-3">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{t('landing.preview.revenue')}</p>
                    <p className="text-lg font-bold">{formatMoney(cash + mpesa)}</p>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-semibold text-success-text">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatPercent(12.5, language, true)}
                  </span>
                </div>
                <div className="flex h-24 items-end gap-2" aria-hidden="true">
                  {bars.map((height, index) => (
                    <span
                      key={index}
                      className={cn('flex-1 rounded-t bg-primary/35', index === bars.length - 2 && 'bg-primary')}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-control border bg-card p-3">
                <p className="text-xs text-muted-foreground">{t('nav.washers')}</p>
                <ul className="mt-3 space-y-3">
                  {[
                    ['J', 'Juma', '12'],
                    ['O', 'Otieno', '10'],
                    ['W', 'Wanjiru', '9'],
                  ].map(([initial, name, cars]) => (
                    <li key={name} className="flex items-center gap-2 text-xs">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
                        {initial}
                      </span>
                      <span className="flex-1 font-medium">{name}</span>
                      <span className="tabular text-muted-foreground">{cars}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-control border border-danger/30 bg-danger-soft p-3 text-danger-text">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t('landing.preview.alertTitle', { amount: formatMoney(800) })}</p>
                <p className="text-xs">{t('landing.preview.alertBody')}</p>
              </div>
              <span className="hidden rounded-md bg-card px-2 py-1 text-xs font-semibold sm:inline">{t('landing.preview.closeDay')}</span>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="sr-only">{t('landing.preview.label')}</figcaption>
    </figure>
  );
}

function DashboardStat({ label, value, tone }: { label: string; value: string; tone?: 'success' }) {
  return (
    <div className="min-w-0 rounded-control border bg-card p-3">
      <p className="truncate text-[11px] text-muted-foreground">{label}</p>
      <p className={cn('tabular mt-1 truncate text-sm font-bold', tone === 'success' && 'text-success-text')}>{value}</p>
    </div>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto mb-9 max-w-2xl space-y-2 text-center lg:mb-12">
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>}
      <h2 id={id} className="text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="leading-relaxed text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

const PROBLEMS: { key: 'totals' | 'mpesa' | 'commissions'; icon: LucideIcon }[] = [
  { key: 'totals', icon: Calculator },
  { key: 'mpesa', icon: ReceiptText },
  { key: 'commissions', icon: WalletCards },
];

function ProblemSection() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="problem-title" className="border-y bg-card py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHeading
          id="problem-title"
          eyebrow={t('landing.problem.eyebrow')}
          title={t('landing.problem.title')}
          subtitle={t('landing.problem.body')}
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {PROBLEMS.map(({ key, icon: Icon }) => (
            <li key={key} className="rounded-card border bg-background p-5">
              <Icon className="mb-4 h-7 w-7 text-danger-text" aria-hidden="true" />
              <h3 className="font-semibold">{t(`landing.problem.items.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.problem.items.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS: { key: 'book' | 'enter' | 'review'; icon: LucideIcon }[] = [
  { key: 'book', icon: BookOpen },
  { key: 'enter', icon: ClipboardList },
  { key: 'review', icon: Smartphone },
];

function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-20 py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHeading id="how-title" title={t('landing.how.title')} subtitle={t('landing.how.subtitle')} />
        <ol className="grid gap-8 md:grid-cols-3">
          {STEPS.map(({ key, icon: Icon }, index) => (
            <li key={key} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
              {index < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute left-14 right-[-2rem] top-7 hidden h-px bg-border md:block" />
              )}
              <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                <Icon className="h-6 w-6" aria-hidden="true" />
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-secondary text-xs font-bold text-secondary-foreground">
                  {index + 1}
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">{t(`landing.how.steps.${key}.title`)}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{t(`landing.how.steps.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const FEATURES: { key: 'commissions' | 'reconcile' | 'whatsapp' | 'photo' | 'audit' | 'offline'; icon: LucideIcon }[] = [
  { key: 'commissions', icon: Users },
  { key: 'reconcile', icon: ArrowLeftRight },
  { key: 'whatsapp', icon: MessageCircle },
  { key: 'photo', icon: Camera },
  { key: 'audit', icon: FileClock },
  { key: 'offline', icon: WifiOff },
];

function Features() {
  const { t } = useTranslation();
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 border-y bg-card py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHeading id="features-title" title={t('landing.features.title')} subtitle={t('landing.features.subtitle')} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ key, icon: Icon }) => (
            <li key={key}>
              <Card className="h-full p-5 transition-shadow hover:shadow-md">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-control bg-secondary text-secondary-foreground">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-semibold">{t(`landing.features.items.${key}.title`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.features.items.${key}.body`)}</p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const AUDIENCES: { key: 'owner' | 'manager' | 'clerk'; icon: LucideIcon }[] = [
  { key: 'owner', icon: ShieldCheck },
  { key: 'manager', icon: ChartNoAxesColumnIncreasing },
  { key: 'clerk', icon: UserRound },
];

function Audience() {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="audience-title" className="py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHeading
          id="audience-title"
          eyebrow={t('landing.audience.eyebrow')}
          title={t('landing.audience.title')}
          subtitle={t('landing.audience.body')}
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {AUDIENCES.map(({ key, icon: Icon }) => (
            <li key={key} className="rounded-card border bg-card p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold">{t(`landing.audience.items.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.audience.items.${key}.body`)}</p>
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
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-20 border-y bg-card py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHeading id="pricing-title" title={t('landing.pricing.title')} subtitle={t('landing.pricing.subtitle')} />
        <ul className="grid gap-4 lg:grid-cols-3">
          {PLAN_ORDER.map((plan, index) => {
            const definition = PLANS[plan];
            const previous = index > 0 ? PLAN_ORDER[index - 1]! : null;
            const features = previous
              ? definition.features.filter((feature) => !PLANS[previous].features.includes(feature))
              : definition.features;
            const popular = plan === 'pro';
            const name = t(`plans.names.${plan}`);

            return (
              <li key={plan}>
                <Card className={cn('flex h-full flex-col gap-5 p-6', popular && 'border-2 border-primary shadow-lg')}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-semibold">{name}</h3>
                    {popular && <Badge>{t('landing.pricing.popular')}</Badge>}
                  </div>
                  <div>
                    <div>
                      <MoneyText amount={definition.priceKes} className="text-3xl font-bold" />
                      <span className="ml-1 text-sm text-muted-foreground">{t('landing.pricing.perMonth')}</span>
                    </div>
                    <Badge variant="success" className="mt-3">
                      {t('landing.pricing.firstMonth')}
                    </Badge>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {t('plans.branchLimit', { count: definition.branchLimit })}
                    </p>
                  </div>
                  <div className="flex-1 space-y-3">
                    {previous && (
                      <p className="text-sm font-medium">
                        {t('landing.pricing.everythingIn', { plan: t(`plans.names.${previous}`) })}
                      </p>
                    )}
                    <ul className="space-y-2.5">
                      {features.map((feature) => (
                        <li key={feature} className="flex gap-2 text-sm">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          {t(`plans.features.${feature}`)}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Button asChild variant={popular ? 'default' : 'outline'} className="w-full">
                    <a href="#get-started">{t('landing.pricing.choose', { plan: name })}</a>
                  </Button>
                </Card>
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
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 py-14 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 lg:px-8">
        <SectionHeading id="faq-title" title={t('landing.faq.title')} subtitle={t('landing.faq.subtitle')} />
        <div className="divide-y rounded-card border bg-card px-4 shadow-sm sm:px-6">
          {FAQS.map((key) => (
            <details key={key} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-4 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <span className="flex-1">{t(`landing.faq.items.${key}.question`)}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="pb-5 pr-8 text-sm leading-relaxed text-muted-foreground">
                {t(`landing.faq.items.${key}.answer`)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));

  return (
    <section id="get-started" aria-labelledby="cta-title" className="scroll-mt-20 border-t bg-card py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid items-center gap-6 overflow-hidden rounded-card bg-primary p-6 text-primary-foreground shadow-lg lg:grid-cols-[.85fr_1.15fr] lg:gap-10 lg:p-10">
          <div className="space-y-5">
            <h2 id="cta-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t('landing.cta.title')}
            </h2>
            <p className="max-w-xl text-base opacity-90">{t('landing.cta.body')}</p>
            <Button asChild size="lg" variant="secondary">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                {t('landing.cta.whatsapp')}
              </a>
            </Button>
          </div>
          <DeferredLeadForm />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));

  return (
    <footer className="border-t bg-background">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">{t('landing.footer.tagline')}</p>
          <p className="text-xs text-muted-foreground">{t('landing.footer.rights', { year: new Date().getFullYear() })}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">{t('landing.footer.contact')}</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a className="hover:text-foreground hover:underline" href={whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
            <li>
              <a className="hover:text-foreground hover:underline" href="mailto:hello@washdesk.co.ke">
                hello@washdesk.co.ke
              </a>
            </li>
          </ul>
        </div>
        <div className="space-y-4">
          <nav aria-label={t('landing.footer.contact')}>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link className="hover:text-foreground hover:underline" to="/privacy">
                  {t('landing.footer.privacy')}
                </Link>
              </li>
              <li>
                <Link className="hover:text-foreground hover:underline" to="/terms">
                  {t('landing.footer.terms')}
                </Link>
              </li>
            </ul>
          </nav>
          <div>
            <p className="mb-2 text-sm font-semibold">{t('landing.footer.language')}</p>
            <LanguageToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
