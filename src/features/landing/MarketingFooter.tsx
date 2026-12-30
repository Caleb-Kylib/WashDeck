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
    ['#walkthrough', 'landing.footer.guide'],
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
    <footer className="relative overflow-hidden bg-brand-ink text-brand-ink-foreground">
      <div
        aria-hidden="true"
        className="landing-gradient-pan absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-violet via-brand-coral to-brand-sun"
      />
      <div aria-hidden="true" className="absolute -right-32 -top-48 h-96 w-96 rounded-full bg-brand-violet/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-48 -left-24 h-80 w-80 rounded-full bg-brand-sky/20 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-brand-coral/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12 lg:px-8 lg:pt-16">
        <div className="mb-12 grid gap-8 border-b border-brand-ink-foreground/15 pb-10 lg:grid-cols-[1.35fr_.75fr_.85fr_.85fr]">
          <div className="space-y-5">
            <Link to="/" className="inline-flex rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Logo className="text-2xl text-brand-ink-foreground [&_svg_rect]:fill-primary [&_svg_path]:fill-primary-foreground" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-brand-ink-foreground/65">{t('landing.footer.tagline')}</p>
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
              <Button asChild size="sm" className="border-brand-ink-foreground/25 bg-transparent text-brand-ink-foreground hover:bg-brand-ink-foreground/10">
                <Link to={signedIn ? '/app' : '/login'}>{signedIn ? t('landing.nav.dashboard') : t('landing.nav.login')}</Link>
              </Button>
            </div>
          </div>

          <FooterColumn title={t('landing.footer.product')} links={product.map(([href, key]) => ({ href, label: t(key) }))} />
          <FooterColumn title={t('landing.footer.solutions')} links={solutions.map(([href, key]) => ({ href, label: t(key) }))} />

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink-foreground">{t('landing.footer.contact')}</h2>
            <ul className="mt-4 space-y-3 text-sm text-brand-ink-foreground/65">
              <li>
                <a className="group flex items-center gap-2 transition-colors hover:text-brand-ink-foreground" href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 text-brand-lime" aria-hidden="true" />
                  {t('landing.footer.whatsapp')}
                </a>
              </li>
              <li>
                <a className="group flex items-center gap-2 transition-colors hover:text-brand-ink-foreground" href="mailto:hello@washdesk.co.ke">
                  <Mail className="h-4 w-4 text-brand-sun" aria-hidden="true" />
                  hello@washdesk.co.ke
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-coral" aria-hidden="true" />
                {t('landing.footer.location')}
              </li>
            </ul>
            <div className="mt-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-ink-foreground/70">{t('landing.footer.language')}</p>
              {/* Light pill so the toggle keeps its normal, readable colours on the dark footer. */}
              <LanguageToggle className="inline-flex rounded-control bg-card px-2 py-1 text-foreground" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 text-xs text-brand-ink-foreground/55 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>{t('landing.footer.rights', { year: new Date().getFullYear() })}</span>
            <Link className="transition-colors hover:text-brand-ink-foreground hover:underline" to="/privacy">
              {t('landing.footer.privacy')}
            </Link>
            <Link className="transition-colors hover:text-brand-ink-foreground hover:underline" to="/terms">
              {t('landing.footer.terms')}
            </Link>
          </div>
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              {t('landing.footer.builtFor')}
            </span>
            <a className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-ink-foreground/20 transition-colors hover:bg-brand-ink-foreground/10" href="#main" aria-label={t('landing.footer.backToTop')}>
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
      <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink-foreground">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm text-brand-ink-foreground/65">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <a className="group inline-flex items-center gap-1.5 transition-colors hover:text-brand-ink-foreground" href={link.href}>
              <span className="h-1.5 w-1.5 rounded-full bg-brand-sun opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
