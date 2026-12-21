// Register only in production: development and preview editing should not be cached.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // The website remains usable if service workers are unavailable.
    });
  });
}
