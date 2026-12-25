// Register only in production: development and preview editing should not be cached.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // The website remains usable if service workers are unavailable.
    });
  });
}

// L'évènement peut arriver pendant l'écran de bienvenue : on le garde pour le bouton.
export const install: { prompt: Event | null } = { prompt: null };
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  install.prompt = event;
});
window.addEventListener('appinstalled', () => { install.prompt = null; });
