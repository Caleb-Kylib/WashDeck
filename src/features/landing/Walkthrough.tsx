import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  BookOpen,
  Check,
  CircleCheck,
  ClipboardCheck,
  Clock,
  Cloud,
  Cpu,
  History,
  Lightbulb,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Settings,
  ShieldCheck,
  Smartphone,
  UserRound,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useIsDesktop } from '@/lib/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { Reveal, useReducedMotion } from './LandingMotion';
import { TONE_STYLES, type Tone } from './landingTones';

type Mode = 'simple' | 'technical';

const STAGES: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'setup', icon: Settings, tone: 'violet' },
  { key: 'book', icon: BookOpen, tone: 'sun' },
  { key: 'entry', icon: ClipboardCheck, tone: 'sky' },
  { key: 'mpesa', icon: ArrowLeftRight, tone: 'lime' },
  { key: 'close', icon: Lock, tone: 'coral' },
  { key: 'review', icon: Smartphone, tone: 'aqua' },
];

const POINTS = ['one', 'two', 'three'] as const;

/**
 * Step-by-step guide to a WashDesk day. The same six stages are explained in
 * plain language or in technical terms, chosen with a toggle.
 */
export default function Walkthrough() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>('simple');

  return (
    <section
      id="walkthrough"
      aria-labelledby="walkthrough-title"
      className="relative scroll-mt-32 overflow-hidden bg-gradient-to-b from-brand-violet-soft/70 via-background to-brand-sky-soft/60 py-16 lg:py-24"
    >
      <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-25" />
      <div aria-hidden="true" className="landing-float absolute -left-24 top-24 h-64 w-64 rounded-full bg-brand-coral/15 blur-3xl" />
      <div aria-hidden="true" className="landing-float-delayed absolute -right-24 bottom-24 h-72 w-72 rounded-full bg-brand-sun/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        <Reveal className="mx-auto max-w-3xl space-y-3 text-center">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-brand-violet-text">{t('landing.walkthrough.eyebrow')}</p>
          <h2 id="walkthrough-title" className="text-3xl font-black tracking-[-0.03em] sm:text-4xl">
            {t('landing.walkthrough.title')}
          </h2>
          <p className="leading-relaxed text-muted-foreground">{t('landing.walkthrough.subtitle')}</p>
        </Reveal>

        <Reveal delay={80} className="mt-8 flex flex-col items-center gap-3">
          <ToggleGroup
            type="single"
            value={mode}
            onValueChange={(value) => value && setMode(value as Mode)}
            aria-label={t('landing.walkthrough.modeLabel')}
            className="w-full max-w-md border bg-card p-1.5 shadow-lg"
          >
            <ToggleGroupItem
              value="simple"
              className="h-12 gap-2 text-sm data-[state=on]:bg-primary data-[state=on]:text-primary-foreground lg:h-11"
            >
              <Lightbulb aria-hidden="true" />
              {t('landing.walkthrough.modes.simple')}
            </ToggleGroupItem>
            <ToggleGroupItem
              value="technical"
              className="h-12 gap-2 text-sm data-[state=on]:bg-primary data-[state=on]:text-primary-foreground lg:h-11"
            >
              <Cpu aria-hidden="true" />
              {t('landing.walkthrough.modes.technical')}
            </ToggleGroupItem>
          </ToggleGroup>
          <p className="text-center text-sm text-muted-foreground" aria-live="polite">
            {t(`landing.walkthrough.modesHint.${mode}`)}
          </p>
        </Reveal>

        <StageExplorer mode={mode} />
        <FollowOneCar />

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.45fr_1fr]">
          <div key={mode} className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
            {mode === 'simple' ? <Glossary /> : <UnderTheHood />}
          </div>
          <Needs />
        </div>
      </div>
    </section>
  );
}

function StageExplorer({ mode }: { mode: Mode }) {
  const { t } = useTranslation();
  const isDesktop = useIsDesktop();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const interacted = useRef(false);
  const stage = STAGES[index]!;
  const tone = TONE_STYLES[stage.tone];
  const Icon = stage.icon;
  const base = `landing.walkthrough.stages.${stage.key}`;

  // On mobile the tabs scroll sideways; keep the selected one in view.
  useEffect(() => {
    if (!interacted.current || isDesktop) return;
    const tab = tabRefs.current[index];
    tab?.parentElement?.scrollTo({ left: tab.offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' });
  }, [index, isDesktop, reduced]);

  const select = (next: number, focus = false) => {
    interacted.current = true;
    const wrapped = (next + STAGES.length) % STAGES.length;
    setIndex(wrapped);
    if (focus) tabRefs.current[wrapped]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: STAGES.length - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next, true);
  };

  return (
    <div className="mt-10 grid gap-5 lg:grid-cols-[340px_1fr] lg:gap-6">
      <div
        role="tablist"
        aria-label={t('landing.walkthrough.stageListLabel')}
        aria-orientation={isDesktop ? 'vertical' : 'horizontal'}
        className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {STAGES.map((item, i) => {
          const selected = i === index;
          const itemTone = TONE_STYLES[item.tone];
          return (
            <button
              key={item.key}
              ref={(node) => {
                tabRefs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`walkthrough-tab-${item.key}`}
              aria-selected={selected}
              aria-controls="walkthrough-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={onKeyDown}
              className={cn(
                'group flex min-h-[4.5rem] min-w-[15rem] shrink-0 snap-start items-center gap-3 rounded-card border p-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-w-0',
                selected ? cn('bg-card shadow-lg ring-2', itemTone.ring) : 'bg-card/60 hover:-translate-y-0.5 hover:bg-card hover:shadow-md',
              )}
            >
              <span
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black transition-transform duration-300',
                  selected ? cn(itemTone.fill, 'scale-105 text-brand-ink') : cn(itemTone.soft, itemTone.text),
                )}
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{t(`landing.walkthrough.stages.${item.key}.title`)}</span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {t(`landing.walkthrough.stages.${item.key}.who`)} · {t(`landing.walkthrough.stages.${item.key}.when`)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id="walkthrough-panel"
        aria-labelledby={`walkthrough-tab-${stage.key}`}
        tabIndex={0}
        className="relative overflow-hidden rounded-[1.5rem] border bg-card shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div aria-hidden="true" className={cn('h-2', tone.fill)} />
        <div aria-hidden="true" className={cn('absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-60 blur-3xl', tone.soft)} />

        <div key={`${stage.key}-${mode}`} className="relative space-y-6 p-6 animate-in fade-in-0 slide-in-from-right-4 duration-500 lg:p-8">
          <div className="flex flex-wrap items-start gap-4">
            <span className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-brand-ink shadow-lg', tone.fill)}>
              <Icon className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn('text-xs font-black uppercase tracking-[0.16em]', tone.text)}>
                {t('landing.walkthrough.stageOf', { current: index + 1, total: STAGES.length })}
              </p>
              <h3 className="mt-1 text-2xl font-black tracking-tight">{t(`${base}.title`)}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold', tone.soft, tone.text)}>
                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">{t('landing.walkthrough.who')}: </span>
                  {t(`${base}.who`)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">{t('landing.walkthrough.when')}: </span>
                  {t(`${base}.when`)}
                </span>
              </div>
            </div>
          </div>

          <p className="text-base leading-relaxed sm:text-lg">{t(`${base}.${mode}.body`)}</p>

          <ul className="space-y-3">
            {POINTS.map((point, i) => (
              <li
                key={point}
                className="flex gap-3 animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both"
                style={{ animationDelay: `${120 + i * 90}ms`, animationDuration: '450ms' }}
              >
                <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full', tone.soft, tone.text)}>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground sm:text-base">{t(`${base}.${mode}.points.${point}`)}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between gap-3 border-t pt-5">
            <Button variant="outline" onClick={() => select(index - 1)} aria-label={t('landing.walkthrough.previous')}>
              <ArrowLeft aria-hidden="true" />
              <span className="hidden sm:inline">{t('landing.walkthrough.previous')}</span>
            </Button>
            <div className="flex gap-1.5" aria-hidden="true">
              {STAGES.map((item, i) => (
                <span
                  key={item.key}
                  className={cn(
                    'h-2 rounded-full transition-all duration-300',
                    i === index ? cn('w-6', TONE_STYLES[item.tone].fill) : 'w-2 bg-muted',
                  )}
                />
              ))}
            </div>
            <Button onClick={() => select(index + 1)} aria-label={t('landing.walkthrough.next')}>
              <span className="hidden sm:inline">{t('landing.walkthrough.next')}</span>
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

const CAR_STEPS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'book', icon: BookOpen, tone: 'sun' },
  { key: 'entry', icon: Cloud, tone: 'sky' },
  { key: 'match', icon: CircleCheck, tone: 'lime' },
  { key: 'result', icon: Banknote, tone: 'violet' },
];

const STEP_MS = 2400;

/** Animated example of one book line moving through the system. */
function FollowOneCar() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !playing || !inView) return;
    const timer = window.setInterval(() => setActive((step) => (step + 1) % CAR_STEPS.length), STEP_MS);
    return () => window.clearInterval(timer);
  }, [reduced, playing, inView]);

  // With reduced motion every step is shown as complete.
  const current = reduced ? CAR_STEPS.length - 1 : active;
  const progress = (current / (CAR_STEPS.length - 1)) * 100;

  return (
    <Reveal className="mt-12">
      <div ref={ref} className="relative overflow-hidden rounded-[1.5rem] bg-brand-ink p-6 text-brand-ink-foreground shadow-2xl lg:p-8">
        <div aria-hidden="true" className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-brand-violet/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-brand-sky/25 blur-3xl" />

        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h3 className="text-2xl font-black tracking-tight">{t('landing.walkthrough.example.title')}</h3>
            <p className="mt-1 text-sm text-brand-ink-foreground/70">{t('landing.walkthrough.example.subtitle')}</p>
          </div>
          {!reduced && (
            <Button
              variant="outline"
              size="sm"
              className="border-brand-ink-foreground/25 bg-transparent text-brand-ink-foreground hover:bg-brand-ink-foreground/10 hover:text-brand-ink-foreground"
              onClick={() => setPlaying((value) => !value)}
              aria-pressed={!playing}
            >
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {playing ? t('landing.walkthrough.example.pause') : t('landing.walkthrough.example.play')}
            </Button>
          )}
        </div>

        <div className="relative mt-8">
          <div aria-hidden="true" className="absolute left-6 top-6 hidden h-1 w-[calc(100%-3rem)] rounded-full bg-brand-ink-foreground/10 lg:block">
            <div
              className="landing-gradient-pan h-full rounded-full bg-gradient-to-r from-brand-sun via-brand-lime to-brand-violet transition-[width] duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <ol className="grid gap-4 lg:grid-cols-4">
            {CAR_STEPS.map((step, i) => {
              const StepIcon = step.icon;
              const stepTone = TONE_STYLES[step.tone];
              const done = i < current;
              const isActive = i === current;
              return (
                <li key={step.key}>
                  <button
                    type="button"
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => {
                      setActive(i);
                      setPlaying(false);
                    }}
                    className={cn(
                      'relative flex w-full items-start gap-3 rounded-card p-1 text-left transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sun lg:flex-col',
                      isActive || done ? 'opacity-100' : 'opacity-55 hover:opacity-80',
                    )}
                  >
                    <span
                      className={cn(
                        'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-brand-ink transition-transform duration-500',
                        stepTone.fill,
                        isActive && 'scale-110 shadow-[0_0_0_6px_hsl(var(--brand-ink-foreground)/0.12)]',
                      )}
                    >
                      {done ? <Check className="h-6 w-6" aria-hidden="true" /> : <StepIcon className="h-6 w-6" aria-hidden="true" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold">{t(`landing.walkthrough.example.steps.${step.key}.title`)}</span>
                      <span
                        className={cn(
                          'mt-2 block rounded-control border px-3 py-2 font-mono text-xs leading-relaxed transition-colors duration-500',
                          isActive
                            ? 'border-brand-ink-foreground/30 bg-brand-ink-foreground/15'
                            : 'border-brand-ink-foreground/10 bg-brand-ink-foreground/5',
                        )}
                      >
                        {t(`landing.walkthrough.example.steps.${step.key}.detail`)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Reveal>
  );
}

const GLOSSARY: { key: string; tone: Tone }[] = [
  { key: 'reconciliation', tone: 'lime' },
  { key: 'sync', tone: 'sky' },
  { key: 'offline', tone: 'violet' },
  { key: 'commission', tone: 'sun' },
  { key: 'closing', tone: 'coral' },
  { key: 'audit', tone: 'aqua' },
];

function Glossary() {
  const { t } = useTranslation();
  return (
    <div className="h-full rounded-[1.5rem] border bg-card p-6 shadow-sm lg:p-8">
      <h3 className="flex items-center gap-2 text-xl font-black tracking-tight">
        <Lightbulb className="h-5 w-5 text-brand-sun-text" aria-hidden="true" />
        {t('landing.walkthrough.glossary.title')}
      </h3>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        {GLOSSARY.map(({ key, tone }) => (
          <div key={key} className="rounded-card border p-4 transition-shadow hover:shadow-md">
            <dt>
              <span className={cn('inline-flex rounded-full px-3 py-1 text-xs font-black', TONE_STYLES[tone].soft, TONE_STYLES[tone].text)}>
                {t(`landing.walkthrough.glossary.items.${key}.term`)}
              </span>
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`landing.walkthrough.glossary.items.${key}.meaning`)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const SPECS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'offline', icon: WifiOff, tone: 'violet' },
  { key: 'sync', icon: RefreshCw, tone: 'sky' },
  { key: 'money', icon: Banknote, tone: 'sun' },
  { key: 'matching', icon: ArrowLeftRight, tone: 'lime' },
  { key: 'access', icon: ShieldCheck, tone: 'coral' },
  { key: 'history', icon: History, tone: 'aqua' },
];

function UnderTheHood() {
  const { t } = useTranslation();
  return (
    <div className="h-full rounded-[1.5rem] border bg-card p-6 shadow-sm lg:p-8">
      <h3 className="flex items-center gap-2 text-xl font-black tracking-tight">
        <Cpu className="h-5 w-5 text-brand-violet-text" aria-hidden="true" />
        {t('landing.walkthrough.underHood.title')}
      </h3>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {SPECS.map(({ key, icon: SpecIcon, tone }) => (
          <li key={key} className="flex gap-3 rounded-card border p-4 transition-shadow hover:shadow-md">
            <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', TONE_STYLES[tone].soft, TONE_STYLES[tone].text)}>
              <SpecIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold">{t(`landing.walkthrough.underHood.items.${key}.title`)}</span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                {t(`landing.walkthrough.underHood.items.${key}.body`)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const NEEDS = ['phone', 'prices', 'washers', 'mpesa'] as const;

function Needs() {
  const { t } = useTranslation();
  return (
    <div className="relative h-full overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-brand-sun-soft via-card to-brand-coral-soft p-6 shadow-sm lg:p-8">
      <div aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-sun/30 blur-2xl" />
      <h3 className="relative text-xl font-black tracking-tight">{t('landing.walkthrough.needs.title')}</h3>
      <ul className="relative mt-6 space-y-3">
        {NEEDS.map((key) => (
          <li key={key} className="flex gap-3 rounded-control bg-card/80 p-3 shadow-sm backdrop-blur">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-lime text-brand-ink">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium">{t(`landing.walkthrough.needs.items.${key}`)}</span>
          </li>
        ))}
      </ul>
      <p className="relative mt-5 text-sm font-semibold text-brand-coral-text">{t('landing.walkthrough.needs.note')}</p>
    </div>
  );
}
