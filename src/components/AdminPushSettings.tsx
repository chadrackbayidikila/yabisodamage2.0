import { useEffect, useState } from 'react';
import { Bell, BellRing, Smartphone, X } from 'lucide-react';
import { supabase } from '@/lib/stats';

const OWNER_EMAIL = 'chadrackbayidikila150@gmail.com';
const toApplicationKey = (value: string) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
};

export default function AdminPushSettings() {
  const supported = typeof window !== 'undefined' &&
    'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const standalone = typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true);
  const [authorized, setAuthorized] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const check = async () => {
      const { data } = await client.auth.getUser();
      setAuthorized(data.user?.email?.toLowerCase() === OWNER_EMAIL);
    };
    void check();
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      setAuthorized(session?.user.email?.toLowerCase() === OWNER_EMAIL);
      if (!session) setOpen(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authorized || !supported) return;
    void navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => setSubscribed(Boolean(subscription)))
      .catch(() => setSubscribed(false));
  }, [authorized, supported]);

  const enable = async () => {
    if (!supabase || !supported || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setMessage('Autorisation refusée. Active les notifications dans les réglages de YA BISO DAMAGE.');
        return;
      }
      const { data: keyData, error: keyError } = await supabase.functions.invoke('order-push', {
        body: { action: 'key' },
      });
      if (keyError || !keyData?.key) throw new Error('Clé de notification indisponible.');

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription() ??
        await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toApplicationKey(keyData.key),
        });
      const { error } = await supabase.functions.invoke('order-push', {
        body: { action: 'admin-subscribe', subscription: subscription.toJSON() },
      });
      if (error) throw new Error("L'inscription de cet appareil a échoué.");
      setSubscribed(true);
      setMessage('Notifications YA BISO DAMAGE activées sur cet appareil.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Activation impossible. Réessaie.');
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    if (!supabase || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const { data, error } = await supabase.functions.invoke('order-push', {
        body: { action: 'test-admin' },
      });
      if (error || !data?.sent) throw new Error("Le test n'a pas pu être envoyé.");
      setMessage('Test envoyé. Vérifie le centre de notifications de ton appareil.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Échec du test.');
    } finally {
      setBusy(false);
    }
  };

  const sendAndroidTest = async () => {
    if (!supabase || busy) return;
    if (!window.confirm('Envoyer une notification de test à tous les appareils Android abonnés aux notifications de YA BISO DAMAGE ?')) return;
    setBusy(true);
    setMessage('');
    try {
      const { data, error } = await supabase.functions.invoke('order-push', {
        body: { action: 'test-customer-android' },
      });
      if (error || !data?.sent) throw new Error(data?.error || "Le test Android n'a pas pu être envoyé.");
      setMessage(`Test envoyé à ${data.accepted} appareil(s) Android sur ${data.targets} abonnement(s). Verrouille l'écran du Samsung et attends sans ouvrir l'application.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Échec du test Android.');
    } finally {
      setBusy(false);
    }
  };

  if (!authorized) return null;

  return <div className="fixed bottom-24 right-4 z-[65]">
    {open && <section className="mb-3 w-[min(88vw,360px)] rounded-2xl border border-emerald-400/20 bg-ink-900 p-4 text-white shadow-2xl">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
          {subscribed ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">Notifications YA BISO DAMAGE</h2>
          <p className="mt-1 text-xs leading-5 text-white/55">Commandes, paiements, nouveaux partenaires et retraits.</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="text-white/50"><X className="h-4 w-4" /></button>
      </div>
      {!supported
        ? <p className="mt-3 text-xs text-amber-200">Notifications indisponibles dans ce navigateur. Sur iPhone, installe YA BISO DAMAGE sur l'écran d'accueil.</p>
        : <>
          {!standalone && <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-200">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0" />
            Pour recevoir les alertes lorsque Safari est fermé, installe YA BISO DAMAGE sur l'écran d'accueil et ouvre-la depuis son icône.
          </p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => void enable()} disabled={busy}
              className="rounded-xl bg-gradient-to-r from-emerald-700 to-orange-600 px-3 py-2.5 text-xs font-bold disabled:opacity-50">
              {busy ? 'Activation…' : subscribed ? 'Réactiver' : 'Activer les notifications'}
            </button>
            <button type="button" onClick={() => void sendTest()} disabled={busy || !subscribed}
              className="rounded-xl border border-white/15 px-3 py-2.5 text-xs font-semibold text-white/80 disabled:opacity-40">
              Envoyer un test admin
            </button>
            <button type="button" onClick={() => void sendAndroidTest()} disabled={busy}
              className="rounded-xl border border-orange-300/40 px-3 py-2.5 text-xs font-semibold text-orange-100 disabled:opacity-40">
              Tester les Android clients
            </button>
          </div>
        </>}
      {message && <p role="status" className="mt-3 text-xs leading-5 text-emerald-200">{message}</p>}
    </section>}
    <button type="button" onClick={() => setOpen((value) => !value)}
      aria-label="Notifications administrateur"
      className="ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-emerald-700 to-orange-600 text-white shadow-xl">
      {subscribed ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
    </button>
  </div>;
}
