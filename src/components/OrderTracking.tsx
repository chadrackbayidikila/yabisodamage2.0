import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/stats';

const STEPS = [['received', 'Commande reçue'], ['confirmed', 'Confirmée'], ['preparing', 'En préparation'], ['delivering', 'En route (environ 45 min)'], ['delivered', 'Livrée']];

const toKey = (value: string) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const read = () => { try { return localStorage.getItem('yb-order'); } catch { return null; } };

// Bouton fixe en haut : pas de geste de déplacement, pour éviter toute saccade
// ou capture tactile qui perturbe le défilement sur iPhone.
function FloatingButton({ onTap }: { onTap: () => void }) {
  return <button
    type="button"
    onClick={onTap}
    style={{
      position: 'fixed',
      top: 'calc(env(safe-area-inset-top, 0px) + 104px)',
      left: 12,
      zIndex: 44,
    }}
    className="select-none rounded-full bg-brand-gold px-4 py-3 text-sm font-bold text-ink-950 shadow-xl"
  >🛵 Suivre ma commande</button>;
}

export default function OrderTracking() {
  const [orderId, setOrderId] = useState(read);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [key, setKey] = useState('');
  const [message, setMessage] = useState('');
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  useEffect(() => {
    const update = () => setOrderId(read());
    window.addEventListener('yb-order', update);
    return () => window.removeEventListener('yb-order', update);
  }, []);

  useEffect(() => {
    if (!orderId || !supabase) return;
    const refresh = async () => {
      const { data } = await supabase!.rpc('order_track', { p_order: orderId });
      if (data) setStatus(data.status);
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 20000);
    return () => window.clearInterval(timer);
  }, [orderId, open]);

  useEffect(() => {
    if (!open || !supported || !supabase) return;
    void supabase.functions.invoke('order-push', { body: { action: 'key' } }).then(({ data }) => setKey(data?.key ?? ''));
  }, [open, supported]);

  const enable = async () => {
    try {
      // La demande d'autorisation doit suivre directement le toucher (iPhone).
      if (await Notification.requestPermission() !== 'granted') { setMessage('Notifications refusées. Autorisez-les dans les réglages.'); return; }
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription()
        ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(key) });
      const { error } = await supabase!.rpc('save_order_push', { p_order: orderId, p_sub: subscription.toJSON() });
      setMessage(error ? 'Activation impossible. Réessayez.' : '✅ Notifications activées pour cette commande.');
    } catch {
      setMessage('Activation impossible sur ce navigateur.');
    }
  };

  if (!orderId || !status) return null;
  const current = STEPS.findIndex(([id]) => id === status);

  if (!open) {
    if (status === 'delivered' || status === 'cancelled') return null;
    return <FloatingButton onTap={() => setOpen(true)} />;
  }

  return <div className="fixed inset-0 z-[70] overflow-y-auto bg-ink-950 px-6 py-8 text-white">
    <div className="mx-auto max-w-sm space-y-4">
      <h2 className="font-display text-2xl font-extrabold">Ma commande</h2>
      <p className="text-sm text-white/50">Référence : {orderId.slice(0, 8)}</p>
      {status === 'cancelled' ? <p className="text-red-300">Commande annulée. Contactez-nous sur WhatsApp.</p>
        : <ol className="space-y-3">{STEPS.map(([id, label], index) => <li key={id} className={index <= current ? 'font-bold text-emerald-300' : 'text-white/35'}>{index <= current ? '✅' : '○'} {label}</li>)}</ol>}
      {supported
        ? <button type="button" disabled={!key} onClick={() => void enable()} className="w-full rounded-xl bg-gradient-to-r from-brand-green to-brand-orange px-4 py-4 text-sm font-bold disabled:opacity-50">🔔 Activer les notifications</button>
        : <p className="text-sm text-amber-200">Sur iPhone, ajoutez YA BISO à l’écran d’accueil et commandez depuis l’application pour recevoir les notifications.</p>}
      {message && <p role="status" className="text-sm text-amber-200">{message}</p>}
      <button type="button" onClick={() => setOpen(false)} className="w-full text-sm underline text-white/60">Retour au menu</button>
    </div>
  </div>;
}
