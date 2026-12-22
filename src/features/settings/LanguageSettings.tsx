import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { languageSchema } from '@/core/models';
import { api } from '@/lib/api';
import { LANGUAGES } from '@/lib/i18n';
import { useUiStore } from '@/lib/stores/ui';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useErrorMessage } from '@/components/shared/ErrorState';
import { THEME_OPTIONS } from '@/app/layout/UserMenu';

const schema = z.object({
  language: languageSchema,
  theme: z.enum(['light', 'dark', 'system']),
});
type Values = z.infer<typeof schema>;

/** Language and theme for this user. Language is also saved to the profile so SMS use it. */
export default function LanguageSettings() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const errorMessage = useErrorMessage();
  const { language, theme, setLanguage, setTheme } = useUiStore();
  const form = useForm<Values>({ resolver: zodResolver(schema), values: { language, theme } });

  const save = useMutation({
    mutationFn: async (v: Values) => {
      setLanguage(v.language);
      setTheme(v.theme);
      await api.auth.updateProfile({ language: v.language });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.success(t('settings.languageForm.saved'));
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => save.mutate(v))} noValidate>
          <CardHeader>
            <CardTitle>{t('settings.sections.language')}</CardTitle>
            <CardDescription>{t('settings.languageForm.description')}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('settings.languageForm.language')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {LANGUAGES.map((l) => (
                        <SelectItem key={l.code} value={l.code}>
                          {l.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="theme"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('shell.theme')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {THEME_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {t(o.labelKey)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
              {save.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              {t('common.save')}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
