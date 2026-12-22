import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { formatKenyanPhone } from '@/core/phone';
import { leadSchema, postMarketingLead, type LeadInput, type MarketingLead } from './marketing';

const defaults: LeadInput = { name: '', carWashName: '', phone: '', branches: 1 };

export default function LeadForm() {
  const { t } = useTranslation();
  const [result, setResult] = useState<MarketingLead | null>(null);
  const [submitError, setSubmitError] = useState(false);
  const form = useForm<LeadInput>({ resolver: zodResolver(leadSchema), defaultValues: defaults });

  const submit = async (values: LeadInput) => {
    setSubmitError(false);
    try {
      setResult(await postMarketingLead(values));
    } catch {
      setSubmitError(true);
    }
  };

  if (result) {
    return (
      <Card className="border-success/30 bg-success-soft/95 text-success-text shadow-2xl backdrop-blur">
        <CardContent className="flex min-h-[390px] flex-col items-center justify-center gap-4 p-6 text-center lg:p-8">
          <CheckCircle2 className="h-12 w-12" aria-hidden="true" />
          <div className="space-y-2">
            <h3 className="text-xl font-bold">{t('landing.lead.successTitle')}</h3>
            <p className="max-w-md text-sm">
              {t('landing.lead.successBody', {
                name: result.name,
                phone: formatKenyanPhone(result.phone),
                carWash: result.carWashName,
              })}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setResult(null);
              form.reset(defaults);
            }}
          >
            {t('landing.lead.another')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary-foreground/20 bg-card/95 text-card-foreground shadow-2xl backdrop-blur">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} noValidate>
          <CardHeader className="border-b bg-gradient-to-r from-secondary/70 via-card to-warning-soft/70">
            <CardTitle className="text-xl">{t('landing.lead.title')}</CardTitle>
            <CardDescription>{t('landing.lead.body')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('landing.lead.name')}</FormLabel>
                    <FormControl>
                      <Input {...field} autoComplete="name" placeholder={t('landing.lead.namePlaceholder')} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="carWashName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('landing.lead.carWash')}</FormLabel>
                    <FormControl>
                      <Input {...field} autoComplete="organization" placeholder={t('landing.lead.carWashPlaceholder')} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('landing.lead.phone')}</FormLabel>
                    <FormControl>
                      <Input {...field} type="tel" inputMode="tel" autoComplete="tel" placeholder={t('landing.lead.phonePlaceholder')} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="branches"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('landing.lead.branches')}</FormLabel>
                    <FormControl>
                      <Input
                        ref={field.ref}
                        name={field.name}
                        onBlur={field.onBlur}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={50}
                        value={field.value}
                        onChange={(event) => field.onChange(Number(event.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {submitError && (
              <p role="alert" className="rounded-control bg-danger-soft p-3 text-sm font-medium text-danger-text">
                {t('landing.lead.error')}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
              {form.formState.isSubmitting ? t('landing.lead.submitting') : t('landing.lead.submit')}
            </Button>
            <p className="text-xs text-muted-foreground">{t('landing.lead.privacy')}</p>
          </CardContent>
        </form>
      </Form>
    </Card>
  );
}
