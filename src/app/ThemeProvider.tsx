import { useApplyTheme } from '@/lib/stores/ui';

function ThemeSync() {
  useApplyTheme();
  return null;
}

/** Theme is the only global provider needed by public marketing routes. */
export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeSync />
      {children}
    </>
  );
}
