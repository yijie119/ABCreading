export const APP_VERSION = 'v1.9';
export const APP_RELEASE_DATE = '2026-12-08';
export const APP_RELEASE_HIGHLIGHTS = 'iPad 录音直转标准 WAV 音频 + 过滤 Gemini 3 思考段落防 JSON 解析失败 + 失败展示详细原因';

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
