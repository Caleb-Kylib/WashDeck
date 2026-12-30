import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Menu, MessageCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { Logo } from '@/components/shared/Logo';
import { cn } from '@/lib/utils';
import { useActiveSection, useScrollProgress } from './LandingMotion';
import { whatsAppUrl } from './contact';

const SECTION_IDS = ['problem', 'how-it-works', 'walkthrough', 'features', 'pricing', 'faq'] as const;

/** The detailed guide belongs to "How it works" in the navigation. */
const isLinkActive = (linkId: string, active: string) =>
  active === linkId || (linkId === 'how-it-works' && active === 'walkthrough');

export default function MarketingHeader({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const progress = useScrollProgress();
  const whatsapp = whatsAppUrl(t('landing.hero.whatsappMessage'));
  const links = useMemo(
    () => [
      { id: 'problem', label: t('landing.nav.why') },
      { id: 'how-it-works', label: t('landing.nav.howItWorks') },
      { id: 'features', label: t('landing.nav.features') },
      { id: 'pricing', label: t('landing.nav.pricing') },
      { id: 'faq', label: t('landing.nav.faq') },
    ],
    [t],
  );

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 pt-safe">
      <div className="relative bg-brand-ink text-brand-ink-foreground">
        <span
          aria-hidden="true"
          className="landing-gradient-pan absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-brand-violet via-brand-coral to-brand-sun"
        />
        <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-center text-xs font-medium sm:text-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-lime" aria-hidden="true" />
          <span>{t('landing.nav.announcement')}</span>
          <a className="inline-flex items-center gap-1 font-bold text-brand-sun underline-offset-4 hover:underline" href="#get-started">
            {t('landing.nav.announcementCta')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="relative border-b bg-background/90 shadow-sm backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-4 px-4 lg:px-8">
          <Link
            to="/"
            className="shrink-0 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t('common.appName')}
          >
            <Logo className="text-xl" />
          </Link>
          <span className="hidden rounded-full border border-brand-sun/40 bg-brand-sun-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-brand-sun-text xl:inline-flex">
            {t('landing.nav.kenya')}
          </span>

          <nav aria-label={t('landing.nav.label')} className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center rounded-full border bg-card/75 p-1 shadow-sm">
              {links.map((link) => {
                const selected = isLinkActive(link.id, active);
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      aria-current={selected ? 'location' : undefined}
                      className={cn(
                        'inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        selected
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <LanguageToggle className="hidden 2xl:flex" />
            <Button asChild variant="ghost">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t('landing.nav.whatsapp')}>
                <MessageCircle aria-hidden="true" />
                <span className="hidden xl:inline">{t('landing.nav.whatsapp')}</span>
              </a>
            </Button>
            {signedIn ? (
              <Button asChild>
                <Link to="/app">
                  {t('landing.nav.dashboard')}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost">
                  <Link to="/login">{t('landing.nav.login')}</Link>
                </Button>
                <Button asChild>
                  <a href="#get-started">
                    {t('landing.nav.startFree')}
                    <ArrowRight aria-hidden="true" />
                  </a>
                </Button>
              </>
            )}
          </div>

          <Button
            variant="outline"
            size="icon"
            className="ml-auto rounded-full lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? t('common.close') : t('landing.nav.menu')}
            aria-expanded={menuOpen}
            aria-controls="mobile-marketing-nav"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>

        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 origin-left bg-gradient-to-r from-brand-violet via-brand-coral to-brand-sun"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <div
        className={cn(
          'fixed inset-x-0 bottom-0 top-[calc(6.75rem+env(safe-area-inset-top))] z-50 bg-background/98 px-4 pb-safe backdrop-blur-xl transition-all duration-300 lg:hidden',
          menuOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-3 opacity-0',
        )}
        id="mobile-marketing-nav"
        aria-hidden={!menuOpen}
      >
        <nav aria-label={t('landing.nav.label')} className="mx-auto flex h-full max-w-lg flex-col overflow-y-auto py-6">
          <ol className="space-y-1">
            {links.map((link, index) => (
              <li key={link.id}>
                <a
                  className="group flex min-h-14 items-center gap-4 rounded-control px-3 text-lg font-semibold transition-colors hover:bg-accent"
                  href={`#${link.id}`}
                  onClick={() => setMenuOpen(false)}
                  tabIndex={menuOpen ? 0 : -1}
                >
                  <span className="tabular text-xs font-bold text-primary">0{index + 1}</span>
                  <span className="flex-1">{link.label}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>

          <div className="mt-6 rounded-card bg-gradient-to-br from-brand-violet-soft via-card to-brand-sun-soft p-5">
            <p className="text-sm font-bold text-primary">{t('landing.nav.announcement')}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t('landing.hero.note')}</p>
          </div>

          <div className="mt-auto space-y-3 border-t pt-6">
            <LanguageToggle />
            <Button asChild size="lg" className="w-full">
              <Link to={signedIn ? '/app' : '/login'} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
                {signedIn ? t('landing.nav.dashboard') : t('landing.nav.login')}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            {!signedIn && (
              <Button asChild size="lg" variant="outline" className="w-full">
                <a href="#get-started" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
                  {t('landing.nav.startFree')}
                </a>
              </Button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
