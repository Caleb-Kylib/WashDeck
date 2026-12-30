/**
 * Homepage colour tones. Full class strings live here so Tailwind's JIT can
 * find them. Text on `fill` should use `text-brand-ink`; text on `soft`
 * should use the matching `text` class.
 */
export type Tone = 'violet' | 'sky' | 'coral' | 'sun' | 'lime' | 'aqua';

export interface ToneStyle {
  soft: string;
  text: string;
  fill: string;
  border: string;
  /** Gradient start for cards: combine with `bg-gradient-to-br ... to-card`. */
  from: string;
  ring: string;
}

export const TONE_STYLES: Record<Tone, ToneStyle> = {
  violet: {
    soft: 'bg-brand-violet-soft',
    text: 'text-brand-violet-text',
    fill: 'bg-brand-violet',
    border: 'border-brand-violet/30',
    from: 'from-brand-violet-soft',
    ring: 'ring-brand-violet',
  },
  sky: {
    soft: 'bg-brand-sky-soft',
    text: 'text-brand-sky-text',
    fill: 'bg-brand-sky',
    border: 'border-brand-sky/30',
    from: 'from-brand-sky-soft',
    ring: 'ring-brand-sky',
  },
  coral: {
    soft: 'bg-brand-coral-soft',
    text: 'text-brand-coral-text',
    fill: 'bg-brand-coral',
    border: 'border-brand-coral/30',
    from: 'from-brand-coral-soft',
    ring: 'ring-brand-coral',
  },
  sun: {
    soft: 'bg-brand-sun-soft',
    text: 'text-brand-sun-text',
    fill: 'bg-brand-sun',
    border: 'border-brand-sun/40',
    from: 'from-brand-sun-soft',
    ring: 'ring-brand-sun',
  },
  lime: {
    soft: 'bg-brand-lime-soft',
    text: 'text-brand-lime-text',
    fill: 'bg-brand-lime',
    border: 'border-brand-lime/30',
    from: 'from-brand-lime-soft',
    ring: 'ring-brand-lime',
  },
  aqua: {
    soft: 'bg-brand-aqua-soft',
    text: 'text-brand-aqua-text',
    fill: 'bg-brand-aqua',
    border: 'border-brand-aqua/30',
    from: 'from-brand-aqua-soft',
    ring: 'ring-brand-aqua',
  },
};

export const TONE_CYCLE: Tone[] = ['violet', 'sky', 'coral', 'lime', 'sun', 'aqua'];
