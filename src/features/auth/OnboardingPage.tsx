import { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Check, Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useSessionStore } from '@/lib/stores/session';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { Logo } from '@/components/shared/Logo';
import { OfflineBanner } from '@/components/shared/OfflineBanner';
import { useErrorMessage } from '@/components/shared/ErrorState';
import { useAuth } from './useAuth';
import {
  DEFAULT_PAY_AMOUNT,
  DEFAULT_SERVICES,
  ONBOARDING_STEPS,
  STEP_FIELDS,
  onboardingSchema,
  toOnboardingInput,
  type OnboardingForm,
  type WasherRow,
} from './onboardingSchema';

/** Number input bound to a numeric form value; empty input becomes NaN so Zod reports "required". */
function numberInputProps(field: { value: number; onChange: (v: number) => void; onBlur: () => void; name: string }) {
  return {
    name: field.name,
    onBlur: field.onBlur,
    type: 'number' as const,
    inputMode: 'numeric' as const,
    min: 0,
    value: Number.isNaN(field.value) ? '' : field.value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      field.onChange(e.target.value === '' ? Number.NaN : Number(e.target.value)),
  };
}

export default function OnboardingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const auth = useAuth();
  const errorMessage = useErrorMessage();
  const setActiveTenant = useSessionStore((s) => s.setActiveTenant);
  const [stepIndex, setStepIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const step = ONBOARDING_STEPS[stepIndex]!;
  const isLast = stepIndex === ONBOARDING_STEPS.length - 1;

  const form = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema),
    mode: 'onTouched',
    defaultValues: {
      ownerName: auth.user?.name ?? '',
      businessName: '',
      branchName: '',
      location: '',
      services: DEFAULT_SERVICES,
      washers: [{ name: '', payType: 'per_car', amount: DEFAULT_PAY_AMOUNT.per_car, period: 'month' }],
      clerk: { invite: true, name: '', phone: '' },
    },
  });

  // Move focus to the step heading so screen readers announce the new step.
  useEffect(() => {
    headingRef.current?.focus();
  }, [stepIndex]);

  const create = useMutation({
    mutationFn: (values: OnboardingForm) => api.tenancy.completeOnboarding(toOnboardingInput(values)),
    onSuccess: async ({ tenant, branch }) => {
      setActiveTenant(tenant.id, branch.id);
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.success(t('onboarding.created', { name: tenant.name }));
      navigate('/app', { replace: true });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const next = async () => {
    const ok = await form.trigger(STEP_FIELDS[step], { shouldFocus: true });
    if (!ok) return;
    if (isLast) void form.handleSubmit((v) => create.mutate(v))();
    else setStepIndex((i) => i + 1);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <OfflineBanner />
      <header className="flex items-center justify-between px-4 py-3 pt-safe lg:px-8">
        <Logo />
        <LanguageToggle />
      </header>

      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-2 lg:pb-12">
        <div className="mb-4 space-y-1">
          <p className="text-sm font-medium text-primary">
            {t('onboarding.stepOf', { current: stepIndex + 1, total: ONBOARDING_STEPS.length })}
          </p>
          <h1 className="text-2xl font-bold tracking-tight">{t('onboarding.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('onboarding.subtitle')}</p>
        </div>

        <ol className="mb-4 grid grid-cols-4 gap-2" aria-label={t('onboarding.title')}>
          {ONBOARDING_STEPS.map((s, i) => (
            <li key={s} aria-current={i === stepIndex ? 'step' : undefined} className="space-y-1.5">
              <div className={cn('h-1.5 rounded-full', i <= stepIndex ? 'bg-primary' : 'bg-muted')} />
              <span className={cn('hidden text-xs sm:block', i === stepIndex ? 'font-semibold' : 'text-muted-foreground')}>
                {t(`onboarding.steps.${s}`)}
              </span>
            </li>
          ))}
        </ol>

        <Form {...form}>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void next();
            }}
          >
            <Card>
              <CardHeader>
                <CardTitle>
                  <span ref={headingRef} tabIndex={-1} className="outline-none">
                    {t(`onboarding.steps.${step}`)}
                  </span>
                </CardTitle>
                {step === 'services' && <CardDescription>{t('onboarding.servicesHelp')}</CardDescription>}
                {step === 'washers' && <CardDescription>{t('onboarding.washersHelp')}</CardDescription>}
                {step === 'clerk' && <CardDescription>{t('onboarding.clerkHelp')}</CardDescription>}
              </CardHeader>
              <CardContent>
                {step === 'business' && <BusinessStep />}
                {step === 'services' && <ServicesStep />}
                {step === 'washers' && <WashersStep />}
                {step === 'clerk' && <ClerkStep />}
              </CardContent>
            </Card>

            {/* Sticky on mobile so the primary action is always reachable. */}
            <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-card/95 px-4 py-3 pb-safe backdrop-blur lg:static lg:mt-4 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <div className="mx-auto flex max-w-2xl gap-2">
                {stepIndex > 0 && (
                  <Button variant="outline" size="lg" onClick={() => setStepIndex((i) => i - 1)} disabled={create.isPending}>
                    <ArrowLeft aria-hidden="true" />
                    {t('common.back')}
                  </Button>
                )}
                <Button type="submit" size="lg" className="flex-1" disabled={create.isPending}>
                  {create.isPending ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : isLast ? (
                    <Check aria-hidden="true" />
                  ) : null}
                  {create.isPending ? t('onboarding.creating') : isLast ? t('onboarding.finish') : t('common.continue')}
                  {!isLast && <ArrowRight aria-hidden="true" />}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </main>
    </div>
  );
}

function TextField({
  name,
  label,
  placeholder,
  optional,
}: {
  name: 'ownerName' | 'businessName' | 'branchName' | 'location';
  label: string;
  placeholder: string;
  optional?: boolean;
}) {
  const { t } = useTranslation();
  const { control } = useFormContext<OnboardingForm>();
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label}
            {optional && <span className="ml-1 font-normal text-muted-foreground">({t('common.optional')})</span>}
          </FormLabel>
          <FormControl>
            <Input {...field} placeholder={placeholder} autoComplete="off" />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function BusinessStep() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <TextField name="ownerName" label={t('onboarding.ownerName')} placeholder={t('onboarding.ownerNamePlaceholder')} />
      </div>
      <div className="sm:col-span-2">
        <TextField name="businessName" label={t('onboarding.businessName')} placeholder={t('onboarding.businessNamePlaceholder')} />
      </div>
      <TextField name="branchName" label={t('onboarding.branchName')} placeholder={t('onboarding.branchNamePlaceholder')} />
      <TextField name="location" label={t('onboarding.location')} placeholder={t('onboarding.locationPlaceholder')} optional />
    </div>
  );
}

function ServicesStep() {
  const { t } = useTranslation();
  const { control, formState } = useFormContext<OnboardingForm>();
  const { fields, append, remove } = useFieldArray({ control, name: 'services' });
  const rootError = formState.errors.services?.root?.message ?? formState.errors.services?.message;

  return (
    <div className="space-y-3">
      {fields.map((f, i) => (
        <div key={f.id} className="grid grid-cols-[1fr_8rem_auto] items-start gap-2">
          <FormField
            control={control}
            name={`services.${i}.name`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className={cn(i > 0 && 'sr-only')}>{t('onboarding.serviceName')}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`services.${i}.price`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className={cn(i > 0 && 'sr-only')}>{t('onboarding.servicePrice')}</FormLabel>
                <FormControl>
                  <Input {...numberInputProps(field)} className="tabular" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            variant="ghost"
            size="icon"
            className={cn(i === 0 && 'mt-6')}
            onClick={() => remove(i)}
            disabled={fields.length === 1}
            aria-label={t('onboarding.removeService', { name: f.name || t('onboarding.serviceName') })}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      ))}
      {rootError && (
        <p role="alert" className="text-xs font-medium text-danger-text">
          {t(rootError)}
        </p>
      )}
      <Button variant="outline" onClick={() => append({ name: '', price: Number.NaN })}>
        <Plus aria-hidden="true" />
        {t('onboarding.addService')}
      </Button>
    </div>
  );
}

function WashersStep() {
  const { t } = useTranslation();
  const { control, formState } = useFormContext<OnboardingForm>();
  const { fields, append, remove } = useFieldArray({ control, name: 'washers' });
  const rootError = formState.errors.washers?.root?.message ?? formState.errors.washers?.message;

  return (
    <div className="space-y-3">
      {fields.map((f, i) => (
        <WasherRowFields
          key={f.id}
          index={i}
          canRemove={fields.length > 1}
          onRemove={() => remove(i)}
        />
      ))}
      {rootError && (
        <p role="alert" className="text-xs font-medium text-danger-text">
          {t(rootError)}
        </p>
      )}
      <Button
        variant="outline"
        onClick={() => append({ name: '', payType: 'per_car', amount: DEFAULT_PAY_AMOUNT.per_car, period: 'month' })}
      >
        <Plus aria-hidden="true" />
        {t('onboarding.addWasher')}
      </Button>
    </div>
  );
}

function WasherRowFields({ index, canRemove, onRemove }: { index: number; canRemove: boolean; onRemove: () => void }) {
  const { t } = useTranslation();
  const { control, setValue } = useFormContext<OnboardingForm>();
  const payType = useWatch({ control, name: `washers.${index}.payType` });
  const name = useWatch({ control, name: `washers.${index}.name` });
  const amountLabel =
    payType === 'per_car' ? t('onboarding.amountPerCar') : payType === 'percentage' ? t('onboarding.percent') : t('onboarding.salary');

  return (
    <fieldset className="space-y-3 rounded-control border p-3">
      <legend className="sr-only">{name || t('onboarding.washerName')}</legend>
      <div className="flex items-start gap-2">
        <FormField
          control={control}
          name={`washers.${index}.name`}
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>{t('onboarding.washerName')}</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Juma" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          variant="ghost"
          size="icon"
          className="mt-6"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label={t('onboarding.removeWasher', { name: name || t('onboarding.washerName') })}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField
          control={control}
          name={`washers.${index}.payType`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('onboarding.payType')}</FormLabel>
              <Select
                value={field.value}
                onValueChange={(v) => {
                  const type = v as WasherRow['payType'];
                  field.onChange(type);
                  setValue(`washers.${index}.amount`, DEFAULT_PAY_AMOUNT[type], { shouldValidate: true });
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {(['per_car', 'percentage', 'flat'] as const).map((p) => (
                    <SelectItem key={p} value={p}>
                      {t(`onboarding.payTypes.${p}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={`washers.${index}.amount`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{amountLabel}</FormLabel>
              <FormControl>
                <Input
                  {...numberInputProps(field)}
                  step={payType === 'percentage' ? '0.01' : '1'}
                  max={payType === 'percentage' ? 100 : undefined}
                  className="tabular"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {payType === 'flat' && (
          <FormField
            control={control}
            name={`washers.${index}.period`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('onboarding.period')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(['day', 'week', 'month'] as const).map((p) => (
                      <SelectItem key={p} value={p}>
                        {t(`onboarding.periods.${p}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>
    </fieldset>
  );
}

function ClerkStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<OnboardingForm>();
  const invite = useWatch({ control, name: 'clerk.invite' });

  return (
    <div className="space-y-4">
      <FormField
        control={control}
        name="clerk.invite"
        render={({ field }) => (
          <div className="flex min-h-12 items-center justify-between gap-3 rounded-control border p-3">
            <Label htmlFor="invite-clerk" className="text-sm">
              {t('onboarding.inviteClerk')}
            </Label>
            <Switch id="invite-clerk" checked={field.value} onCheckedChange={field.onChange} />
          </div>
        )}
      />
      {invite && (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={control}
            name="clerk.name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('onboarding.clerkName')}</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Faith Akinyi" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="clerk.phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('onboarding.clerkPhone')}</FormLabel>
                <FormControl>
                  <Input {...field} type="tel" inputMode="tel" placeholder="0712 345 678" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )}
    </div>
  );
}
