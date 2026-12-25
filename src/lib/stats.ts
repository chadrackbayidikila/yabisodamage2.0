import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
// À lire avant createClient : Supabase efface ensuite le fragment de l'URL.
export const isRecoveryLink = window.location.hash.includes('type=recovery');
export const supabase = url && key ? createClient(url, key) : null;

function visitorId(): string | null {
  try {
    let id = localStorage.getItem('yb-visitor');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('yb-visitor', id);
    }
    return id;
  } catch {
    return null;
  }
}

// La télémétrie est non bloquante : elle ne doit jamais empêcher une commande.
export function track(kind: 'visit' | 'install' | 'order') {
  const visitor = visitorId();
  if (!supabase || !visitor) return;
  void supabase.from('site_events').insert({ kind, visitor }).then(({ error }) => {
    if (error && import.meta.env.DEV) console.warn('YA BISO analytics:', error.message);
  });
}

export function startTracking() {
  if (window.location.hash === '#admin') return;
  track('visit');

  window.addEventListener('appinstalled', () => track('install'));

  // iOS ne déclenche pas toujours appinstalled : une première ouverture
  // en mode autonome est donc également comptabilisée.
  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) track('install');
}
