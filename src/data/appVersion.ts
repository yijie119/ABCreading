export const APP_VERSION = 'v2.1';
export const APP_RELEASE_DATE = '2026-12-08';
export const APP_RELEASE_HIGHLIGHTS = '全面体检升级：修复听绘本末页误跳/刷星/虚高底分/连胜天数与内存泄漏 + iPad 录音与游乐场语音重构 + 实时语音升级 Gemini 4 Live + 首屏包体瘦身';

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
