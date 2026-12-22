import { registerSW } from 'virtual:pwa-register';
import { toast } from 'sonner';
import i18n from '@/lib/i18n';

/**
 * Registers the service worker. With registerType "prompt", a new version
 * waits until the user taps "Update now", so a clerk is never reloaded
 * mid-entry. (Install prompt and richer update UI come in step 8.)
 */
export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;

  const updateSW = registerSW({
    onNeedRefresh() {
      toast(i18n.t('pwa.updateAvailable'), {
        duration: Infinity,
        action: { label: i18n.t('pwa.reload'), onClick: () => void updateSW(true) },
      });
    },
    onOfflineReady() {
      toast.success(i18n.t('pwa.offlineReady'));
    },
  });
}
