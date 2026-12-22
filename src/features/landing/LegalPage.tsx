import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { Logo } from '@/components/shared/Logo';
import { useDocumentMetadata } from '@/lib/hooks/useDocumentMetadata';

const CONTENT = {
  privacy: [
    ['privacyDataTitle', 'privacyDataBody'],
    ['privacyUseTitle', 'privacyUseBody'],
    ['privacyControlTitle', 'privacyControlBody'],
  ],
  terms: [
    ['termsServiceTitle', 'termsServiceBody'],
    ['termsBillingTitle', 'termsBillingBody'],
    ['termsAvailabilityTitle', 'termsAvailabilityBody'],
  ],
} as const;

export default function LegalPage({ type }: { type: keyof typeof CONTENT }) {
  const { t } = useTranslation();
  const title = t(`landing.legal.${type}Title`);
  const intro = t(`landing.legal.${type}Intro`);
  useDocumentMetadata({
    title: `${title} | WashDesk`,
    description: intro,
    path: type === 'privacy' ? '/privacy' : '/terms',
  });

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card pt-safe">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 lg:px-8">
          <Link to="/" className="rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
          </Link>
          <LanguageToggle />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10 lg:px-8 lg:py-16">
        <Button asChild variant="ghost" className="-ml-3 mb-6">
          <Link to="/">
            <ArrowLeft aria-hidden="true" />
            {t('landing.legal.back')}
          </Link>
        </Button>
        <article className="space-y-8">
          <header className="space-y-3 border-b pb-6">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="text-sm text-muted-foreground">{t('landing.legal.updated')}</p>
            <p className="leading-relaxed text-muted-foreground">{intro}</p>
          </header>
          {CONTENT[type].map(([heading, body]) => (
            <section key={heading} className="space-y-2">
              <h2 className="text-xl font-semibold">{t(`landing.legal.${heading}`)}</h2>
              <p className="leading-relaxed text-muted-foreground">{t(`landing.legal.${body}`)}</p>
            </section>
          ))}
          <p className="border-t pt-6 text-sm text-muted-foreground">
            <a className="font-medium text-primary hover:underline" href="mailto:hello@washdesk.co.ke">
              hello@washdesk.co.ke
            </a>
          </p>
        </article>
      </main>
    </div>
  );
}
