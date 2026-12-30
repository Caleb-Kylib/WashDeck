import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

/**
 * All colours resolve to CSS variables defined in src/index.css so light and
 * dark mode share the same token names. Use semantic classes (bg-primary,
 * text-success-text, bg-warning-soft) rather than raw palette colours.
 */
const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: { '2xl': '1440px' },
    },
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: token('border'),
        input: token('input'),
        ring: token('ring'),
        background: token('background'),
        foreground: token('foreground'),
        primary: {
          DEFAULT: token('primary'),
          hover: token('primary-hover'),
          foreground: token('primary-foreground'),
        },
        secondary: {
          DEFAULT: token('secondary'),
          foreground: token('secondary-foreground'),
        },
        muted: {
          DEFAULT: token('muted'),
          foreground: token('muted-foreground'),
        },
        accent: {
          DEFAULT: token('accent'),
          foreground: token('accent-foreground'),
        },
        destructive: {
          DEFAULT: token('destructive'),
          foreground: token('destructive-foreground'),
        },
        success: {
          DEFAULT: token('success'),
          foreground: token('success-foreground'),
          soft: token('success-soft'),
          text: token('success-text'),
        },
        warning: {
          DEFAULT: token('warning'),
          foreground: token('warning-foreground'),
          soft: token('warning-soft'),
          text: token('warning-text'),
        },
        danger: {
          DEFAULT: token('danger'),
          foreground: token('danger-foreground'),
          soft: token('danger-soft'),
          text: token('danger-text'),
        },
        card: {
          DEFAULT: token('card'),
          foreground: token('card-foreground'),
        },
        popover: {
          DEFAULT: token('popover'),
          foreground: token('popover-foreground'),
        },
        // Homepage palette. See the --brand-* tokens in src/index.css.
        brand: {
          violet: token('brand-violet'),
          'violet-soft': token('brand-violet-soft'),
          'violet-text': token('brand-violet-text'),
          sky: token('brand-sky'),
          'sky-soft': token('brand-sky-soft'),
          'sky-text': token('brand-sky-text'),
          coral: token('brand-coral'),
          'coral-soft': token('brand-coral-soft'),
          'coral-text': token('brand-coral-text'),
          sun: token('brand-sun'),
          'sun-soft': token('brand-sun-soft'),
          'sun-text': token('brand-sun-text'),
          lime: token('brand-lime'),
          'lime-soft': token('brand-lime-soft'),
          'lime-text': token('brand-lime-text'),
          aqua: token('brand-aqua'),
          'aqua-soft': token('brand-aqua-soft'),
          'aqua-text': token('brand-aqua-text'),
          ink: token('brand-ink'),
          'ink-foreground': token('brand-ink-foreground'),
        },
        sidebar: {
          DEFAULT: token('sidebar'),
          foreground: token('sidebar-foreground'),
          active: token('sidebar-active'),
          'active-foreground': token('sidebar-active-foreground'),
        },
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        xl: 'var(--radius-card)',
        lg: 'var(--radius-control)',
        md: 'calc(var(--radius-control) - 4px)',
        sm: 'calc(var(--radius-control) - 6px)',
      },
      spacing: {
        sidebar: '240px',
        touch: '48px',
      },
      minHeight: { touch: '48px' },
      minWidth: { touch: '48px' },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [animate],
};

export default config;
