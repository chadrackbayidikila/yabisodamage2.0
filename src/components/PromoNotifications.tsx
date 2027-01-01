import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { supabase } from '@/lib/stats';

const PROMPT_KEY = 'yb-promo-prompt-dismissed';
const toApplicationKey = (value: string) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
};

export default function PromoNotifications() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standalone || Notification.permission === 'denied') return;

    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription && supabase) {
          await supabase.functions.invoke('promo-push', {
            body: { action: 'subscribe', subscription: subscription.toJSON() },
          });
          return;
        }
        const dismissed = Number(localStorage.getItem(PROMPT_KEY) || 0);
        if (active && Date.now() - dismissed > 7 * 24 * 60 * 60 * 1000) setVisible(true);
      } catch {
        // Ne jamais perturber le chargement ou les commandes si Push est indisponible.
      }
    }, 9000);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(PROMPT_KEY, String(Date.now())); } catch { /* stockage indisponible */ }
    setVisible(false);
  };

  const enable = async () => {
    if (!supabase || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setMessage('Autorisation non accordée. Vous pourrez l’activer dans les réglages de votre iPhone.');
        return;
      }
      const { data: keyData, error: keyError } = await supabase.functions.invoke('order-push', {
        body: { action: 'key' },
      });
      if (keyError || !keyData?.key) throw new Error('Service de notifications momentanément indisponible.');
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription() ??
        await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toApplicationKey(keyData.key),
        });
      const { error } = await supabase.functions.invoke('promo-push', {
        body: { action: 'subscribe', subscription: subscription.toJSON() },
      });
      if (error) throw new Error('Impossible d’activer les notifications. Réessayez.');
      setMessage('C’est activé ! YA BISO DAMAGE vous donnera bientôt de bonnes idées gourmandes.');
      window.setTimeout(() => setVisible(false), 4500);
      try { localStorage.removeItem(PROMPT_KEY); } catch { /* stockage indisponible */ }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Activation impossible.');
    } finally {
      setBusy(false);
    }
  };

  if (!visible) return null;

  return <aside className="fixed bottom-24 left-3 right-3 z-[70] mx-auto max-w-sm rounded-2xl border border-emerald-400/25 bg-ink-900 p-4 text-white shadow-2xl">
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
        <Bell className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">Les bons plans YA BISO arrivent !</p>
        <p className="mt-1 text-xs leading-5 text-white/65">
          Recevez nos idées petit-déjeuner, boissons fraîches, plats du soir et nos vœux les jours de fête.
        </p>
      </div>
      <button type="button" onClick={dismiss} aria-label="Fermer" className="text-white/50">
        <X className="h-4 w-4" />
      </button>
    </div>
    <div className="mt-3 flex items-center justify-between gap-3">
      <button type="button" onClick={dismiss} className="text-xs text-white/55">Pas maintenant</button>
      <button type="button" onClick={() => void enable()} disabled={busy}
        className="rounded-xl bg-gradient-to-r from-emerald-700 to-orange-600 px-4 py-2.5 text-xs font-bold disabled:opacity-50">
        {busy ? 'Activation…' : 'Activer les notifications'}
      </button>
    </div>
    {message && <p role="status" className="mt-3 text-xs leading-5 text-emerald-200">{message}</p>}
  </aside>;
}
