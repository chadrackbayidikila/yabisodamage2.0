import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/stats';

const STEPS = [['received', 'Commande reçue'], ['confirmed', 'Confirmée'], ['preparing', 'En préparation'], ['delivering', 'En route (environ 45 min)'], ['delivered', 'Livrée']];

const toKey = (value: string) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const read = () => { try { return localStorage.getItem('yb-order'); } catch { return null; } };

const PLACE = 'yb-suivi-place';

type ButtonPosition = { x: number; y: number };

function FloatingButton({ onTap }: { onTap: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ pointerId: number; dx: number; dy: number; startX: number; startY: number; moved: boolean } | null>(null);
  const moved = useRef(false);
  const [position, setPosition] = useState<ButtonPosition>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PLACE) ?? 'null');
      if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') return saved;
    } catch { /* stockage indisponible */ }
    return { x: 12, y: Math.max(110, Math.round(window.innerHeight * 0.14)) };
  });

  const clamp = (x: number, y: number) => {
    const el = ref.current;
    const width = el?.offsetWidth ?? 260;
    const height = el?.offsetHeight ?? 52;
    return {
      x: Math.min(Math.max(8, x), Math.max(8, window.innerWidth - width - 8)),
      y: Math.min(Math.max(96, y), Math.max(96, window.innerHeight - height - 110)),
    };
  };

  useEffect(() => {
    const resize = () => {
      setPosition((p) => {
        const next = clamp(p.x, p.y);
        try { localStorage.setItem(PLACE, JSON.stringify(next)); } catch { /* stockage indisponible */ }
        return next;
      });
    };
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
    };
  }, []);

  const finish = (pointerId: number) => {
    const d = drag.current;
    if (!d || d.pointerId !== pointerId) return;
    drag.current = null;
    if (!d.moved || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    const next = clamp(box.left, box.top);
    // Réinitialise le décalage avant d'ancrer la nouvelle position en CSS.
    ref.current.style.transform = 'translate3d(0,0,0)';
    setPosition(next);
    try { localStorage.setItem(PLACE, JSON.stringify(next)); } catch { /* stockage indisponible */ }
  };

  return <button
    ref={ref}
    type="button"
    onPointerDown={(e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const box = e.currentTarget.getBoundingClientRect();
      drag.current = { pointerId: e.pointerId, dx: e.clientX - box.left, dy: e.clientY - box.top, startX: e.clientX, startY: e.clientY, moved: false };
      moved.current = false;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={(e) => {
      const d = drag.current;
      const el = ref.current;
      if (!d || d.pointerId !== e.pointerId || !el) return;
      if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
      d.moved = true;
      moved.current = true;
      const next = clamp(e.clientX - d.dx, e.clientY - d.dy);
      // Aucun rendu React pendant le geste : positionnement GPU direct pour éviter les saccades iOS.
      el.style.transform = `translate3d(${next.x - position.x}px, ${next.y - position.y}px, 0)`;
    }}
    onPointerUp={(e) => finish(e.pointerId)}
    onPointerCancel={(e) => finish(e.pointerId)}
    onLostPointerCapture={(e) => finish(e.pointerId)}
    onClick={(e) => {
      if (moved.current) { e.preventDefault(); e.stopPropagation(); }
      else onTap();
      moved.current = false;
    }}
    style={{
      touchAction: 'none',
      position: 'fixed',
      left: position.x,
      top: position.y,
      transform: 'translate3d(0,0,0)',
      willChange: 'transform',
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
