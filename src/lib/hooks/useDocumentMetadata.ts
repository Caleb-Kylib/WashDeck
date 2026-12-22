import { useEffect } from 'react';

interface Metadata {
  title: string;
  description: string;
  path: string;
}

const SITE_URL = (import.meta.env.VITE_PUBLIC_SITE_URL || 'https://washdesk.co.ke').replace(/\/$/, '');

function setMeta(selector: string, attribute: string, value: string): void {
  document.querySelector(selector)?.setAttribute(attribute, value);
}

/** Updates route-specific title, description, canonical URL and social URL. */
export function useDocumentMetadata({ title, description, path }: Metadata): void {
  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', `${SITE_URL}${path}`);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', `${SITE_URL}${path}`);
  }, [description, path, title]);
}
