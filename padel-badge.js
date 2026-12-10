// Clears the red counter when Padel Thursday is opened or brought to the foreground.
(function () {
  async function clearBadge() {
    if (document.visibilityState !== "visible") return;
    try {
      if ("clearAppBadge" in navigator) await navigator.clearAppBadge();
      if (!("serviceWorker" in navigator)) return;
      const reg = await navigator.serviceWorker.getRegistration(new URL("./", location.href).href);
      if (reg && reg.active) reg.active.postMessage({ type: "PADEL_BADGE_CLEAR" });
    } catch (e) { console.warn("Padel badge:", e); }
  }
  window.addEventListener("pageshow", clearBadge);
  document.addEventListener("visibilitychange", clearBadge);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", clearBadge, { once: true });
  else clearBadge();
})();
