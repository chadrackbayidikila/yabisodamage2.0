// Register the root-scoped service worker early and bypass HTTP cache when checking
// for updates. Android Chrome can otherwise keep an older worker longer than expected.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const register = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });

      // Ask Chrome to check for a new worker on every app launch. This is especially
      // important for installed Android PWAs that may keep an older worker active.
      await registration.update().catch(() => undefined);

      // Wait for an active worker so push subscriptions always belong to the
      // current root-scoped registration, including standalone Android installs.
      await navigator.serviceWorker.ready;
    } catch {
      // The storefront remains usable if service workers are unavailable.
    }
  };

  if (document.readyState === 'complete') {
    void register();
  } else {
    window.addEventListener('load', () => void register(), { once: true });
  }

  // Refresh the worker version when the installed app returns to the foreground.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void navigator.serviceWorker.getRegistration('/').then((registration) =>
        registration?.update().catch(() => undefined),
      );
    }
  });
}

// L'évènement peut arriver pendant l'écran de bienvenue : on le garde pour le bouton.
export const install: { prompt: Event | null } = { prompt: null };
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  install.prompt = event;
});
window.addEventListener('appinstalled', () => { install.prompt = null; });
