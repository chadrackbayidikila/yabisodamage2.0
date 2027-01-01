import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { supabase } from '@/lib/stats';

const toApplicationKey = (value: string) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
};

export default function PromoNotifications() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standalone) return;

    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription && supabase) {
          const { data } = await supabase.functions.invoke('promo-push', {
            body: { action: 'status', endpoint: subscription.endpoint },
          });
          if (data?.subscribed) {
            if (active) setSubscribed(true);
            return;
          }
        }
        if (active) {
          setPermissionDenied(Notification.permission === 'denied');
          setVisible(true);
        }
      } catch {
        // Ne jamais perturber le chargement ou les commandes si Push est indisponible.
      }
    }, 1500);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => setVisible(false);

  const enable = async () => {
    if (!supabase || busy || Notification.permission === 'denied') return;
    setBusy(true);
    setMessage('');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setPermissionDenied(permission === 'denied');
        setMessage(permission === 'denied'
          ? 'Les notifications sont bloquées par iOS. Activez-les dans Réglages > Notifications > YA BISO DAMAGE.'
          : 'Autorisation non accordée. Vous pourrez l’activer à votre prochaine visite.');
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
      setSubscribed(true);
      setMessage('C’est activé ! YA BISO DAMAGE vous donnera bientôt de bonnes idées gourmandes.');
      window.setTimeout(() => setVisible(false), 4500);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Activation impossible.');
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    if (!supabase || busy) return;
    setBusy(true);
    try {
      const subscription = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (subscription) {
        const { error } = await supabase.functions.invoke('promo-push', {
          body: { action: 'unsubscribe', endpoint: subscription.endpoint },
        });
        if (error) throw new Error('Impossible de désactiver les offres pour le moment.');
      }
      setSubscribed(false);
      setManageOpen(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Désactivation impossible.');
      setManageOpen(true);
    } finally { setBusy(false); }
  };

  return <>
    {subscribed && <div className="fixed bottom-24 right-3 z-[69]">
      {manageOpen && <div className="mb-2 w-64 rounded-xl border border-white/10 bg-ink-900 p-3 text-white shadow-xl">
        <p className="text-sm font-semibold">Alertes commerciales activées</p>
        <p className="mt-1 text-xs text-white/60">Les notifications de commande restent actives même si vous désactivez les offres.</p>
        <button type="button" onClick={() => void disable()} disabled={busy} className="mt-3 text-xs font-bold text-orange-300 disabled:opacity-50">{busy ? 'Désactivation…' : 'Désactiver les offres'}</button>
      </div>}
      <button type="button" onClick={() => setManageOpen((value) => !value)} aria-label="Gérer les notifications commerciales" className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-ink-900 text-emerald-300 shadow-lg">
        <Bell className="h-4 w-4" />
      </button>
    </div>}
    {!visible ? null : <aside className="fixed bottom-24 left-3 right-3 z-[70] mx-auto max-w-sm rounded-2xl border border-emerald-400/25 bg-ink-900 p-4 text-white shadow-2xl">
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
        <Bell className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">Les bons plans YA BISO arrivent !</p>
        <p className="mt-1 text-xs leading-5 text-white/65">
          Activez les notifications pour recevoir le suivi de vos commandes, nos idées gourmandes et nos messages les jours de fête.
        </p>
      </div>
      <button type="button" onClick={dismiss} aria-label="Fermer" className="text-white/50">
        <X className="h-4 w-4" />
      </button>
    </div>
    <div className="mt-3 flex items-center justify-between gap-3">
      <button type="button" onClick={dismiss} className="text-xs text-white/55">Pas maintenant</button>
      <button type="button" onClick={() => permissionDenied ? setMessage('Sur iPhone : ouvrez Réglages > Notifications > YA BISO DAMAGE, puis autorisez les notifications.') : void enable()} disabled={busy}
        className="rounded-xl bg-gradient-to-r from-emerald-700 to-orange-600 px-4 py-2.5 text-xs font-bold disabled:opacity-50">
        {busy ? 'Activation…' : permissionDenied ? 'Voir comment les activer' : 'Activer les notifications'}
      </button>
    </div>
    {message && <p role="status" className="mt-3 text-xs leading-5 text-emerald-200">{message}</p>}
  </aside>}
  </>;
}
