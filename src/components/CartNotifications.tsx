import { useEffect, useState } from 'react';
import { supabase } from '@/lib/stats';

const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const toKey = (value: string) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function subscribe() {
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (existing) return existing;
  const { data } = await supabase!.functions.invoke('order-push', { body: { action: 'key' } });
  return registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(data.key) });
}

// Relie la commande au téléphone. Ne bloque jamais le paiement plus de 4 secondes.
export async function linkOrderPush(orderId: string) {
  if (!supabase || !supported() || Notification.permission !== 'granted') return;
  const link = async () => {
    const subscription = await subscribe();
    await supabase!.rpc('save_order_push', { p_order: orderId, p_sub: subscription.toJSON() });
  };
  try {
    await Promise.race([link(), new Promise((resolve) => window.setTimeout(resolve, 4000))]);
  } catch (error) {
    console.error('push', error);
  }
}

export default function CartNotifications() {
  const [permission, setPermission] = useState(() => (supported() ? Notification.permission : 'unsupported'));
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (permission === 'granted') void subscribe().catch(() => undefined);
  }, [permission]);

  const enable = async () => {
    try {
      // La demande doit suivre directement le toucher (iPhone).
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== 'granted') setMessage('Notifications non autorisées. Vous pouvez quand même commander.');
    } catch {
      setMessage('Activation impossible sur ce navigateur.');
    }
  };

  if (permission === 'unsupported') {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent)
      ? <p className="text-xs text-white/50">Pour suivre votre commande par notification, ajoutez YA BISO à l’écran d’accueil et commandez depuis l’application.</p>
      : null;
  }

  return <div className="space-y-1">
    {permission === 'granted'
      ? <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-3 text-xs text-emerald-200">🔔 Suivi activé : vous recevrez les nouvelles de votre commande.</p>
      : <button type="button" onClick={() => void enable()} className="w-full rounded-xl border border-brand-gold/40 bg-brand-gold/10 px-4 py-3 text-sm font-bold text-brand-gold">🔔 Suivre ma commande par notification</button>}
    {message && <p role="status" className="text-xs text-amber-200">{message}</p>}
  </div>;
}
