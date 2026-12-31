import { useEffect, useState } from 'react';
import { supabase } from '@/lib/stats';
import { WHATSAPP_NUMBER } from '@/data/products';

export default function PaymentReturn() {
  const [orderId, setOrderId] = useState(() => new URLSearchParams(window.location.search).get('pay'));
  const [open, setOpen] = useState(Boolean(orderId));
  const [paid, setPaid] = useState(false);
  const [tries, setTries] = useState(0);
  const [failed, setFailed] = useState(false);
  const [cashOnDelivery, setCashOnDelivery] = useState(false);

  useEffect(() => {
    const start = (event: Event) => {
      const detail = (event as CustomEvent<string | { orderId: string; cashOnDelivery?: boolean }>).detail;
      const id = typeof detail === 'string' ? detail : detail.orderId;
      const cash = typeof detail !== 'string' && detail.cashOnDelivery === true;
      setOrderId(id);
      setCashOnDelivery(cash);
      setPaid(false); setFailed(false); setTries(0); setOpen(true);
      if (cash) {
        try { localStorage.setItem('yb-order', id); window.dispatchEvent(new Event('yb-order')); } catch { /* stockage indisponible */ }
      }
    };
    window.addEventListener('yb-pay', start);
    return () => window.removeEventListener('yb-pay', start);
  }, []);

  useEffect(() => {
    if (!orderId || !supabase || paid || failed || cashOnDelivery || tries >= 45) return;
    const client = supabase;
    const timer = window.setTimeout(async () => {
      const { data } = await client.functions.invoke('pay', { body: { action: 'verify', orderId } });
      if (data?.paid) {
        setPaid(true);
        try { localStorage.setItem('yb-order', orderId); window.dispatchEvent(new Event('yb-order')); } catch { /* stockage indisponible */ }
      }
      if (data?.failed) setFailed(true);
      setTries((n) => n + 1);
    }, tries === 0 ? 3000 : 4000);
    return () => window.clearTimeout(timer);
  }, [orderId, paid, failed, cashOnDelivery, tries]);

  if (!open) return null;
  let message = '';
  try { message = localStorage.getItem(`yb-pay-${orderId}`) ?? ''; } catch { /* stockage indisponible */ }
  if (!message) message = 'Bonjour, voici ma commande YA BISO DAMAGE.';
  const full = `${message}\n\nRéférence : ${orderId?.slice(0, 8)}${paid ? '\n✅ Payé en ligne' : cashOnDelivery ? '\n💵 Paiement en espèces à la livraison' : ''}`;

  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950 px-6 text-center text-white">
    <div className="w-full max-w-sm space-y-4">
      <h2 className="font-display text-2xl font-extrabold">{cashOnDelivery ? '✅ Commande enregistrée' : paid ? '✅ Paiement confirmé' : failed ? 'Paiement refusé ou annulé' : tries >= 45 ? 'Paiement non confirmé' : 'Validez sur votre téléphone'}</h2>
      <p className="text-sm text-white/70">{cashOnDelivery ? 'Votre commande est enregistrée. Préparez le montant des produits en espèces et réglez-le à la réception. Les frais de livraison sont à régler séparément au livreur.' : paid ? 'Dernière étape : touchez le bouton ci-dessous pour envoyer votre commande.' : failed ? 'Aucune confirmation de paiement. Revenez au menu pour réessayer.' : 'Saisissez votre code secret sur la demande reçue. Si vous avez été débité, ne payez pas une deuxième fois.'}</p>
      <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener noreferrer" onClick={() => window.dispatchEvent(new Event('yb-sent'))} className="block rounded-xl bg-gradient-to-r from-brand-green to-brand-orange px-4 py-4 text-sm font-bold">Envoyer sur WhatsApp</a>
      <button type="button" className="text-sm underline text-white/60" onClick={() => { window.history.replaceState(null, '', '/'); setOpen(false); }}>Retour au menu</button>
    </div>
  </div>;
}
