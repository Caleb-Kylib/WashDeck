import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Core tests run in the node environment (see vitest.config.ts), so guard DOM access.
const hasDom = typeof window !== 'undefined';

afterEach(() => {
  if (!hasDom) return;
  cleanup();
  localStorage.clear();
});

// jsdom lacks elementFromPoint; input-otp calls it to detect password managers.
if (hasDom && !document.elementFromPoint) {
  document.elementFromPoint = () => null;
}

// jsdom does not implement matchMedia; AppShell and theme code rely on it.
if (hasDom && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}
