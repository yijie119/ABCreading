export const APP_VERSION = 'v2.0';
export const APP_RELEASE_DATE = '2026-12-08';
export const APP_RELEASE_HIGHLIGHTS = 'AI 语音聊升级 iPad 直录 WAV（中英混说听懂）+ 趣味音效与通关奖杯 + 跟读默认 AI 评分 & 🐢慢速示范 + AI 绘本分层插画';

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
