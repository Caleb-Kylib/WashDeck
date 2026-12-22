import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Loader2, Phone, ShieldCheck } from 'lucide-react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { toast } from 'sonner';
import { formatKenyanPhone, normalizeKenyanPhone } from '@/core/phone';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryClient';
import { useSessionStore } from '@/lib/stores/session';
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
    .refine((v) => normalizeKenyanPhone(v) !== null, 'validation.phone'),
});
type PhoneForm = z.infer<typeof phoneSchema>;

const RESEND_SECONDS = 30;
const isMock = (import.meta.env.VITE_API_MODE ?? 'mock') === 'mock';

const DEMO_ACCOUNTS = [
  { phone: '712345678', name: 'Grace Wanjiku', role: 'owner' },
  { phone: '722000002', name: 'Peter Ochieng', role: 'manager' },
  { phone: '733000003', name: 'Faith Akinyi', role: 'clerk' },
  { phone: '700000009', name: 'Brian Mutua', role: 'super_admin' },
] as const;

export default function LoginPage() {
  const { t } = useTranslation();
  const auth = useAuth();
  const [phone, setPhone] = useState<string | null>(null);
  // While OTP verification is running, OtpStep owns the redirect (it honours deep links).
  const [signingIn, setSigningIn] = useState(false);

  if (auth.status === 'authenticated' && !signingIn) return <Navigate to={auth.homePath} replace />;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <OfflineBanner />
      <header className="flex items-center justify-between px-4 py-3 pt-safe lg:px-8">
        <Link to="/" className="rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        <LanguageToggle />
      </header>
      <main id="main" className="flex flex-1 items-start justify-center px-4 pb-10 pt-6 sm:items-center">
        <div className="w-full max-w-md space-y-4">
          {phone ? (
            <OtpStep phone={phone} onBack={() => setPhone(null)} onSigningIn={setSigningIn} />
          ) : (
            <PhoneStep onSent={setPhone} />
          )}
          <p className="text-center text-xs text-muted-foreground">{t('common.tagline')}</p>
        </div>
      </main>
    </div>
  );
}

function PhoneStep({ onSent }: { onSent: (phone: string) => void }) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const form = useForm<PhoneForm>({ resolver: zodResolver(phoneSchema), defaultValues: { phone: '' } });

  const send = useMutation({
    mutationFn: (raw: string) => api.auth.requestOtp(raw),
    onSuccess: (_, raw) => onSent(normalizeKenyanPhone(raw)!),
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{t('auth.loginTitle')}</CardTitle>
        <CardDescription>{t('auth.loginSubtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => send.mutate(v.phone))} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('auth.phoneLabel')}</FormLabel>
                  <div className="flex">
                    <span className="inline-flex items-center rounded-l-control border border-r-0 border-input bg-muted px-3 text-base font-medium text-muted-foreground lg:text-sm">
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
                        className="rounded-l-none text-lg tracking-wide lg:text-base"
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" size="lg" className="w-full" disabled={send.isPending}>
              {send.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Phone aria-hidden="true" />}
              {send.isPending ? t('auth.sendingCode') : t('auth.sendCode')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
    {isMock && (
      <DemoAccounts
        onPick={(p) => {
          form.setValue('phone', p, { shouldValidate: true });
          form.setFocus('phone');
        }}
      />
    )}
    </>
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
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const setSession = useSessionStore((s) => s.setSession);
  const setActiveTenant = useSessionStore((s) => s.setActiveTenant);
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [secondsLeft]);

  const verify = useMutation({
    mutationFn: async (otp: string) => {
      onSigningIn(true);
      const session = await api.auth.verifyOtp(phone, otp);
      setSession(session.token, session.userId);
      return queryClient.fetchQuery({ queryKey: queryKeys.me(session.token), queryFn: () => api.auth.getMe() });
    },
    onSuccess: (me) => {
      const { membership, branch } = resolveActive(me.memberships, null, null);
      if (membership) setActiveTenant(membership.tenantId, branch?.id ?? null);
      if (me.user.name) toast.success(t('auth.welcomeBack', { name: me.user.name.split(' ')[0] }));

      const home = computeHomePath(me.user, me.memberships, membership?.role ?? null);
      const from = (location.state as { from?: string } | null)?.from;
      // Only honour the deep link if it is inside the area this user lands in.
      const target = from && home !== '/onboarding' && from.startsWith(home.startsWith('/platform') ? '/platform' : '/app') ? from : home;
      navigate(target, { replace: true });
    },
    onError: (e) => {
      onSigningIn(false);
      setError(errorMessage(e));
      setCode('');
      inputRef.current?.focus();
    },
  });

  const resend = useMutation({
    mutationFn: () => api.auth.requestOtp(phone),
    onSuccess: () => {
      setSecondsLeft(RESEND_SECONDS);
      toast.success(t('auth.codeResent'));
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = (value: string) => {
    setError(null);
    if (value.length === 6) verify.mutate(value);
    else setError(t('validation.otp'));
  };

  return (
    <Card>
      <CardHeader>
        <Button variant="ghost" size="sm" className="-ml-2 w-fit" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          {t('auth.changeNumber')}
        </Button>
        <CardTitle className="text-xl">{t('auth.otpTitle')}</CardTitle>
        <CardDescription>{t('auth.otpSentTo', { phone: formatKenyanPhone(phone) })}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit(code);
          }}
        >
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
              onChange={(v) => {
                setCode(v);
                setError(null);
              }}
              onComplete={submit}
              disabled={verify.isPending}
              aria-invalid={!!error}
              aria-describedby={error ? 'otp-error' : undefined}
              containerClassName="justify-between"
            >
              <InputOTPGroup className="w-full justify-between">
                {Array.from({ length: 6 }, (_, i) => (
                  <InputOTPSlot key={i} index={i} className={error ? 'border-danger' : undefined} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {error && (
              <p id="otp-error" role="alert" className="text-xs font-medium text-danger-text">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={verify.isPending}>
            {verify.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
            {verify.isPending ? t('auth.verifying') : t('auth.verify')}
          </Button>
          <Button
            variant="link"
            className="w-full"
            disabled={secondsLeft > 0 || resend.isPending}
            onClick={() => resend.mutate()}
          >
            {secondsLeft > 0 ? t('auth.resendIn', { seconds: secondsLeft }) : t('auth.resend')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function DemoAccounts({ onPick }: { onPick: (phone: string) => void }) {
  const { t } = useTranslation();
  return (
    <Card className="border-dashed bg-transparent shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{t('auth.demoTitle')}</CardTitle>
        <CardDescription className="text-xs">{t('auth.demoHint')}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        {DEMO_ACCOUNTS.map((a) => (
          <Button
            key={a.phone}
            variant="outline"
            className="h-auto min-h-12 flex-col items-start gap-0 py-2 text-left"
            aria-label={t('auth.demoUse', { name: a.name })}
            onClick={() => onPick(a.phone)}
          >
            <span className="text-sm font-semibold">{a.name}</span>
            <span className="text-xs font-normal text-muted-foreground">{t(`roles.${a.role}`)}</span>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
