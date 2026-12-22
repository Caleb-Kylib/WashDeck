import { ArrowRight, ArrowUp, CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { Logo } from '@/components/shared/Logo';
import { whatsAppUrl } from './contact';

export default function MarketingFooter({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslation();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));
  const product = [
    ['#features', 'landing.nav.features'],
    ['#how-it-works', 'landing.nav.howItWorks'],
    ['#pricing', 'landing.nav.pricing'],
    ['#faq', 'landing.nav.faq'],
  ] as const;
  const solutions = [
    ['#features', 'landing.features.items.commissions.title'],
    ['#features', 'landing.features.items.reconcile.title'],
    ['#features', 'landing.features.items.photo.title'],
    ['#features', 'landing.features.items.offline.title'],
  ] as const;

  return (
    <footer className="relative overflow-hidden border-t bg-foreground text-background">
      <div aria-hidden="true" className="absolute -right-32 -top-48 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-48 -left-24 h-80 w-80 rounded-full bg-warning/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12 lg:px-8 lg:pt-16">
        <div className="mb-12 grid gap-8 border-b border-background/15 pb-10 lg:grid-cols-[1.35fr_.75fr_.85fr_.85fr]">
          <div className="space-y-5">
            <Link to="/" className="inline-flex rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Logo className="text-2xl text-background [&_svg_rect]:fill-primary [&_svg_path]:fill-primary-foreground" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-background/65">{t('landing.footer.tagline')}</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
              <span className="landing-pulse h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              {t('landing.footer.status')}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="secondary">
                <a href="#get-started">
                  {t('landing.nav.startFree')}
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="sm" className="border-background/25 bg-transparent text-background hover:bg-background/10">
                <Link to={signedIn ? '/app' : '/login'}>{signedIn ? t('landing.nav.dashboard') : t('landing.nav.login')}</Link>
              </Button>
            </div>
          </div>

          <FooterColumn title={t('landing.footer.product')} links={product.map(([href, key]) => ({ href, label: t(key) }))} />
          <FooterColumn title={t('landing.footer.solutions')} links={solutions.map(([href, key]) => ({ href, label: t(key) }))} />

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-background">{t('landing.footer.contact')}</h2>
            <ul className="mt-4 space-y-3 text-sm text-background/65">
              <li>
                <a className="group flex items-center gap-2 transition-colors hover:text-background" href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 text-success" aria-hidden="true" />
                  {t('landing.footer.whatsapp')}
                </a>
              </li>
              <li>
                <a className="group flex items-center gap-2 transition-colors hover:text-background" href="mailto:hello@washdesk.co.ke">
                  <Mail className="h-4 w-4 text-warning" aria-hidden="true" />
                  hello@washdesk.co.ke
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                {t('landing.footer.location')}
              </li>
            </ul>
            <div className="mt-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-background/70">{t('landing.footer.language')}</p>
              <LanguageToggle className="[&_button]:border-background/20 [&_button]:text-background" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 text-xs text-background/55 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>{t('landing.footer.rights', { year: new Date().getFullYear() })}</span>
            <Link className="transition-colors hover:text-background hover:underline" to="/privacy">
              {t('landing.footer.privacy')}
            </Link>
            <Link className="transition-colors hover:text-background hover:underline" to="/terms">
              {t('landing.footer.terms')}
            </Link>
          </div>
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              {t('landing.footer.builtFor')}
            </span>
            <a className="flex h-10 w-10 items-center justify-center rounded-full border border-background/20 transition-colors hover:bg-background/10" href="#main" aria-label={t('landing.footer.backToTop')}>
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="text-sm font-bold uppercase tracking-wider text-background">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm text-background/65">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <a className="group inline-flex items-center gap-1.5 transition-colors hover:text-background" href={link.href}>
              <span className="h-1 w-1 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
