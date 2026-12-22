import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const LeadForm = lazy(() => import('./LeadForm'));

/**
 * Keeps React Hook Form and Zod out of the initial landing-page request. The
 * form chunk starts loading shortly before this section enters the viewport.
 */
export default function DeferredLeadForm() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {visible ? (
        <Suspense fallback={<Skeleton className="h-[390px] rounded-card" />}>
          <LeadForm />
        </Suspense>
      ) : (
        <Skeleton className="h-[390px] rounded-card" />
      )}
    </div>
  );
}
