import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CircleCheck,
  KeyRound,
  Loader2,
  LockKeyhole,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  WifiOff,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { toast } from 'sonner';
import { formatMoney } from '@/core/money';
import { formatKenyanPhone, normalizeKenyanPhone } from '@/core/phone';
import { api, isMockApiMode } from '@/lib/api';
import { useOnlineStatus } from '@/lib/hooks/useOnlineStatus';
import { queryKeys } from '@/lib/queryClient';
import { useSessionStore } from '@/lib/stores/session';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { Logo } from '@/components/shared/Logo';
import { useErrorMessage } from '@/components/shared/ErrorState';
import { OfflineBanner } from '@/components/shared/OfflineBanner';
import { computeHomePath, resolveActive, useAuth } from './useAuth';

const phoneSchema = z.object({
  phone: z
    .string()
    .min(1, 'validation.required')
    .refine((value) => normalizeKenyanPhone(value) !== null, 'validation.phone'),
});
type PhoneForm = z.infer<typeof phoneSchema>;

const RESEND_SECONDS = 30;
const DEMO_CODE = '123456';

const DEMO_ACCOUNTS = [
  { phone: '712345678', name: 'Grace Wanjiku', role: 'owner', businessKey: 'sparkle', initials: 'GW' },
  { phone: '722000002', name: 'Peter Ochieng', role: 'manager', businessKey: 'sparkle', initials: 'PO' },
  { phone: '733000003', name: 'Faith Akinyi', role: 'clerk', businessKey: 'sparkle', initials: 'FA' },
  { phone: '700000009', name: 'Brian Mutua', role: 'super_admin', businessKey: 'platform', initials: 'BM' },
] as const;

export default function LoginPage() {
  const { t } = useTranslation();
  const auth = useAuth();
  const [phone, setPhone] = useState<string | null>(null);
  // During verification OtpStep controls the exact deep-link redirect.
  const [signingIn, setSigningIn] = useState(false);

  if (auth.status === 'authenticated' && !signingIn) return <Navigate to={auth.homePath} replace />;

  return (
    <div className="landing-mesh relative min-h-dvh overflow-hidden bg-background">
      <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <OfflineBanner />

      <header className="relative z-20 flex h-16 items-center justify-between px-4 pt-safe lg:px-8">
        <Link to="/" className="rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link to="/">
              <ArrowLeft aria-hidden="true" />
              {t('auth.backHome')}
            </Link>
          </Button>
          <LanguageToggle />
        </div>
      </header>

      <main id="main" className="relative z-10 mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl items-stretch lg:grid-cols-[1.02fr_.98fr]">
        <LoginStory />
        <section className="flex items-start justify-center px-4 pb-12 pt-5 sm:items-center sm:px-8 lg:px-12 lg:py-10" aria-label={t('auth.loginTitle')}>
          <div className="w-full max-w-[31rem]">
            {phone ? (
              <OtpStep phone={phone} onBack={() => setPhone(null)} onSigningIn={setSigningIn} />
            ) : (
              <PhoneStep onSent={setPhone} />
            )}
            <p className="mt-5 text-center text-xs text-muted-foreground">{t('auth.privacyNote')}</p>
          </div>
        </section>
      </main>
    </div>
  );
}

function LoginStory() {
  const { t } = useTranslation();
  const benefits: { key: 'book' | 'mpesa' | 'offline'; icon: LucideIcon; tone: string }[] = [
    { key: 'book', icon: BookOpen, tone: 'bg-warning text-warning-foreground' },
    { key: 'mpesa', icon: CircleCheck, tone: 'bg-success text-success-foreground' },
    { key: 'offline', icon: WifiOff, tone: 'bg-primary-foreground text-primary' },
  ];

  return (
    <aside className="relative m-4 hidden overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-primary via-primary-hover to-foreground p-10 text-primary-foreground shadow-2xl lg:flex lg:flex-col lg:justify-between">
      <div aria-hidden="true" className="landing-dot-grid absolute inset-0 opacity-15" />
      <div aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-warning/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-success/20 blur-3xl" />

      <div className="relative max-w-lg space-y-5">
        <Badge className="border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground" variant="outline">
          <Sparkles className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
          {t('auth.story.eyebrow')}
        </Badge>
        <h1 className="text-4xl font-black leading-tight tracking-[-0.04em]">{t('auth.story.title')}</h1>
        <p className="leading-relaxed text-primary-foreground/70">{t('auth.story.body')}</p>
      </div>

      <div className="relative my-8 rounded-card border border-primary-foreground/15 bg-primary-foreground/10 p-5 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-primary-foreground/60">{t('auth.preview.branch')}</p>
            <p className="mt-1 font-bold">Sparkle Auto Spa · Westlands</p>
          </div>
          <Badge className="border-success/30 bg-success/15 text-success" variant="outline">
            {t('auth.preview.closed')}
          </Badge>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-3">
          {[
            [t('auth.preview.revenue'), formatMoney(31_400)],
            [t('auth.preview.cars'), '42'],
            [t('auth.preview.issues'), '1'],
          ].map(([label, value], index) => (
            <div key={label} className="rounded-control bg-primary-foreground/10 p-3">
              <dt className="text-[10px] text-primary-foreground/55">{label}</dt>
              <dd className={cn('tabular mt-1 text-sm font-black', index === 2 && 'text-warning')}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ul className="relative space-y-4">
        {benefits.map(({ key, icon: Icon, tone }) => (
          <li key={key} className="flex items-start gap-3">
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', tone)}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">{t(`auth.story.benefits.${key}.title`)}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-primary-foreground/60">{t(`auth.story.benefits.${key}.body`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function PhoneStep({ onSent }: { onSent: (phone: string) => void }) {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const errorMessage = useErrorMessage();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<PhoneForm>({ resolver: zodResolver(phoneSchema), defaultValues: { phone: '' } });

  const send = useMutation({
    mutationFn: (raw: string) => api.auth.requestOtp(raw),
    onSuccess: (_, raw) => {
      setSubmitError(null);
      onSent(normalizeKenyanPhone(raw)!);
    },
    onError: (error) => setSubmitError(errorMessage(error)),
  });

  const sendPhone = (raw: string) => {
    const normalized = normalizeKenyanPhone(raw);
    form.setValue('phone', raw, { shouldValidate: true, shouldDirty: true });
    if (!normalized) {
      form.setFocus('phone');
      return;
    }
    setSubmitError(null);
    send.mutate(raw);
  };

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-primary/15 bg-card/95 shadow-xl backdrop-blur">
        <div className="h-1.5 bg-gradient-to-r from-primary via-success to-warning" />
        <CardHeader className="pb-4">
          <AuthProgress current={1} />
          <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
            <Phone className="h-6 w-6" aria-hidden="true" />
          </div>
          <CardTitle className="pt-2 text-2xl font-black tracking-tight">{t('auth.loginTitle')}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">{t('auth.loginSubtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((values) => sendPhone(values.phone))} className="space-y-5" noValidate>
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.phoneLabel')}</FormLabel>
                    <div className="flex rounded-control shadow-sm focus-within:ring-2 focus-within:ring-ring">
                      <span className="inline-flex h-14 items-center rounded-l-control border border-r-0 border-input bg-muted px-3 text-base font-bold text-muted-foreground">
                        {t('auth.phonePrefix')}
                      </span>
                      <FormControl>
                        <Input
                          {...field}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          autoFocus
                          placeholder={t('auth.phonePlaceholder')}
                          className="h-14 rounded-l-none text-lg tracking-wide shadow-none focus-visible:ring-0 lg:h-14 lg:text-lg"
                          disabled={send.isPending}
                        />
                      </FormControl>
                    </div>
                    <p className="text-xs text-muted-foreground">{t('auth.phoneHint')}</p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!online && (
                <div role="alert" className="flex gap-2 rounded-control bg-warning-soft p-3 text-sm text-warning-text">
                  <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t('auth.onlineRequired')}
                </div>
              )}
              {submitError && (
                <div role="alert" className="rounded-control bg-danger-soft p-3 text-sm font-medium text-danger-text">
                  {submitError}
                </div>
              )}

              <Button type="submit" size="lg" className="group w-full" disabled={send.isPending || !online}>
                {send.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
                {send.isPending ? t('auth.sendingCode') : t('auth.sendCode')}
                {!send.isPending && <ArrowRight className="ml-auto transition-transform group-hover:translate-x-1" aria-hidden="true" />}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <LockKeyhole className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {t('auth.noPassword')}
              </p>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isMockApiMode && <DemoAccounts pending={send.isPending} onPick={sendPhone} />}
    </div>
  );
}

function OtpStep({
  phone,
  onBack,
  onSigningIn,
}: {
  phone: string;
  onBack: () => void;
  onSigningIn: (active: boolean) => void;
}) {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const setSession = useSessionStore((state) => state.setSession);
  const clearSession = useSessionStore((state) => state.clearSession);
  const setActiveTenant = useSessionStore((state) => state.setActiveTenant);
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const verify = useMutation({
    mutationFn: async (otp: string) => {
      onSigningIn(true);
      let token: string | null = null;
      try {
        const session = await api.auth.verifyOtp(phone, otp);
        token = session.token;
        setSession(session.token, session.userId);
        const me = await queryClient.fetchQuery({
          queryKey: queryKeys.me(session.token),
          queryFn: () => api.auth.getMe(),
        });
        return me;
      } catch (authError) {
        // Do not leave a durable half-session when profile loading fails.
        if (token) {
          try {
            await api.auth.signOut();
          } catch {
            // Local rollback below is mandatory even if the server is unreachable.
          }
          queryClient.removeQueries({ queryKey: queryKeys.me(token) });
        }
        clearSession();
        throw authError;
      }
    },
    onSuccess: (me) => {
      const { membership, branch } = resolveActive(me.memberships, null, null);
      if (membership) setActiveTenant(membership.tenantId, branch?.id ?? null);
      if (me.user.name) toast.success(t('auth.welcomeBack', { name: me.user.name.split(' ')[0] }));

      const home = computeHomePath(me.user, me.memberships, membership?.role ?? null);
      const from = (location.state as { from?: string } | null)?.from;
      const target =
        from && home !== '/onboarding' && from.startsWith(home.startsWith('/platform') ? '/platform' : '/app')
          ? from
          : home;
      navigate(target, { replace: true });
    },
    onError: (authError) => {
      onSigningIn(false);
      setError(errorMessage(authError));
      setCode('');
      inputRef.current?.focus();
    },
  });

  const resend = useMutation({
    mutationFn: () => api.auth.requestOtp(phone),
    onSuccess: () => {
      setSecondsLeft(RESEND_SECONDS);
      setError(null);
      toast.success(t('auth.codeResent'));
    },
    onError: (resendError) => setError(errorMessage(resendError)),
  });

  const submit = (value: string) => {
    if (verify.isPending) return;
    setError(null);
    if (value.length === 6) verify.mutate(value);
    else setError(t('validation.otp'));
  };

  const useDemoCode = () => {
    setCode(DEMO_CODE);
    submit(DEMO_CODE);
  };

  return (
    <Card className="overflow-hidden border-primary/15 bg-card/95 shadow-xl backdrop-blur">
      <div className="h-1.5 bg-gradient-to-r from-primary via-success to-warning" />
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" className="-ml-2" onClick={onBack} disabled={verify.isPending}>
            <ArrowLeft aria-hidden="true" />
            {t('auth.changeNumber')}
          </Button>
          <AuthProgress current={2} />
        </div>
        <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-success-soft text-success-text">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <CardTitle className="pt-2 text-2xl font-black tracking-tight">{t('auth.otpTitle')}</CardTitle>
        <CardDescription className="leading-relaxed">
          {t('auth.otpSentTo', { phone: formatKenyanPhone(phone) })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            submit(code);
          }}
        >
          {isMockApiMode && (
            <div className="flex flex-col gap-3 rounded-control border border-primary/20 bg-secondary p-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Zap className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">{t('auth.demoCodeLabel')}</p>
                  <p className="tabular text-lg font-black tracking-[0.18em] text-secondary-foreground">{DEMO_CODE}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={useDemoCode} disabled={verify.isPending || !online}>
                {t('auth.useDemoCode')}
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="otp">{t('auth.otpLabel')}</Label>
            <InputOTP
              id="otp"
              ref={inputRef}
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={code}
              onChange={(value) => {
                setCode(value);
                setError(null);
              }}
              onComplete={submit}
              disabled={verify.isPending}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'otp-error' : 'otp-hint'}
              containerClassName="justify-between"
            >
              <InputOTPGroup className="w-full justify-between gap-1.5 sm:gap-2">
                {Array.from({ length: 6 }, (_, index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className={cn('h-14 min-w-0 flex-1 text-xl', error && 'border-danger bg-danger-soft')}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <p id="otp-hint" className="text-xs text-muted-foreground">{t('auth.otpHint')}</p>
            {error && (
              <p id="otp-error" role="alert" className="rounded-control bg-danger-soft p-3 text-sm font-medium text-danger-text">
                {error}
              </p>
            )}
          </div>

          {!online && (
            <div role="alert" className="flex gap-2 rounded-control bg-warning-soft p-3 text-sm text-warning-text">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {t('auth.onlineRequired')}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={verify.isPending || !online || code.length !== 6}>
            {verify.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
            {verify.isPending ? t('auth.verifying') : t('auth.verify')}
          </Button>

          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-xs text-muted-foreground">{t('auth.didNotReceive')}</p>
            <Button
              variant="link"
              size="sm"
              disabled={secondsLeft > 0 || resend.isPending || verify.isPending || !online}
              onClick={() => resend.mutate()}
            >
              {resend.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              {secondsLeft > 0 ? t('auth.resendIn', { seconds: secondsLeft }) : t('auth.resend')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function AuthProgress({ current }: { current: 1 | 2 }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2" aria-label={t('auth.stepLabel', { current, total: 2 })}>
      <span className="sr-only">{t('auth.stepLabel', { current, total: 2 })}</span>
      {[1, 2].map((step) => (
        <span
          key={step}
          className={cn('h-1.5 w-10 rounded-full transition-colors', step <= current ? 'bg-primary' : 'bg-muted')}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function DemoAccounts({ pending, onPick }: { pending: boolean; onPick: (phone: string) => void }) {
  const { t } = useTranslation();
  return (
    <Card className="overflow-hidden border-dashed border-primary/30 bg-card/70 shadow-none backdrop-blur">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-warning" aria-hidden="true" />
              {t('auth.demoTitle')}
            </CardTitle>
            <CardDescription className="mt-1 text-xs">{t('auth.demoInstruction')}</CardDescription>
          </div>
          <Badge variant="warning">{t('auth.demoBadge')}</Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.phone}
            type="button"
            disabled={pending}
            className="group flex min-h-[4.5rem] items-center gap-3 rounded-control border bg-card p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            aria-label={t('auth.demoUse', { name: account.name })}
            onClick={() => onPick(account.phone)}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-black text-secondary-foreground">
              {account.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{account.name}</span>
              <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                {account.role === 'super_admin' ? <ShieldCheck className="h-3 w-3" /> : account.role === 'owner' ? <Building2 className="h-3 w-3" /> : <UserRound className="h-3 w-3" />}
                {t(`roles.${account.role}`)} · {t(`auth.demoBusinesses.${account.businessKey}`)}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden="true" />
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
