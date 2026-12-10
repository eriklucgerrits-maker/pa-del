// 1) OneSignal FIRST, so its push handling stays exactly as before.
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

// 2) Lightweight badge counter. It never shows or blocks a notification.
const PADEL_BADGE_CACHE = "padel-badge-v2";
const PADEL_BADGE_KEY = "/__padel_badge_count";

async function padelReadCount() {
  try {
    const cache = await caches.open(PADEL_BADGE_CACHE);
    const res = await cache.match(PADEL_BADGE_KEY);
    return res ? (parseInt(await res.text(), 10) || 0) : 0;
  } catch { return 0; }
}
async function padelWriteCount(n) {
  try {
    const cache = await caches.open(PADEL_BADGE_CACHE);
    await cache.put(PADEL_BADGE_KEY, new Response(String(n)));
  } catch {}
}
async function padelBadgeIncrement() {
  try {
    const next = Math.min(99, (await padelReadCount()) + 1);
    await padelWriteCount(next);
    if (self.navigator && "setAppBadge" in self.navigator) await self.navigator.setAppBadge(next);
  } catch {}
}
async function padelBadgeClear() {
  try {
    await padelWriteCount(0);
    if (self.navigator && "clearAppBadge" in self.navigator) await self.navigator.clearAppBadge();
  } catch {}
}

self.addEventListener("push", (event) => {
  // Fire-and-forget inside waitUntil; errors are swallowed so OneSignal is never affected.
  event.waitUntil(padelBadgeIncrement());
});
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "PADEL_BADGE_CLEAR") event.waitUntil(padelBadgeClear());
});
