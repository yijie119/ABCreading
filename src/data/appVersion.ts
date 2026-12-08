export const APP_VERSION = 'v1.5';
export const APP_RELEASE_DATE = '2026-12-08';
export const APP_RELEASE_HIGHLIGHTS = '修复 iOS 语速三档切换（0.55x/1.0x/1.2x）· 全面修复 Lucy 界面与 RAZ B 挑战书推荐';

/**
 * Safely force-refreshes static PWA caches & Service Worker to pull the latest version
 * WITHOUT touching IndexedDB or localStorage (keeps all stars, stickers, books & settings intact!).
 */
export async function forceRefreshAppVersion(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs.map(async (reg) => {
          try {
            await reg.update();
          } catch {
            // ignore
          }
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          await reg.unregister();
        })
      );
    }
    if ('caches' in window) {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
    }
  } finally {
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  }
}
