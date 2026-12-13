export const APP_VERSION = 'v2.2';
export const APP_RELEASE_DATE = '2026-12-13';
export const APP_RELEASE_HIGHLIGHTS = '哥哥专属上新：新增 RAZ D《神秘的黑洞大探险》精绘绘本 + 自选剧情《勇闯巨型黑洞号》（4 种宇宙结局）+ 黄金黑洞与深空望远镜收集贴纸';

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
