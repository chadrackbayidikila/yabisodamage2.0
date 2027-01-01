import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Minus,
  Plus,
  Trash2,
  MapPin,
  Navigation,
  Loader2,
  Truck,
  Send,
  ShoppingBag,
  Banknote,
  Smartphone,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import { supabase, track } from '@/lib/stats';
import CartNotifications, { linkOrderPush } from '@/components/CartNotifications';
import { useCart } from '@/context/CartContext';
import {
  QUARTIERS,
  PAYMENT_METHODS,
  formatFCFA,
  prepDelay,
  getDeliveryInfo,
} from '@/data/products';

type GeoState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; lat: string; lng: string; link: string }
  | { status: 'error'; message: string };

const PAYMENT_ICONS: Record<string, typeof Banknote> = {
  mtn: Smartphone, airtel: Smartphone, orange: Smartphone, card: CreditCard,
  wave: Smartphone, moov: Smartphone, crypto: Banknote, other: Banknote,
  cash_on_delivery: Banknote,
};

export default function CartDrawer() {
  const { lines, add, remove, clear, total, isOpen, setOpen } = useCart();
  const delivery = getDeliveryInfo(lines.map((line) => line.product));
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPayments, setShowPayments] = useState(false);
  const [referral, setReferral] = useState(() => { try { return localStorage.getItem('yb-ref') ?? ''; } catch { return ''; } });
  const changeReferral = (value: string) => {
    const code = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    setReferral(code);
    try { localStorage.setItem('yb-ref', code); } catch { /* stockage indisponible */ }
  };
  const [quartier, setQuartier] = useState('');
  const [payment, setPayment] = useState('');
  const [geo, setGeo] = useState<GeoState>({ status: 'idle' });
  const [error, setError] = useState('');
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    return () => {
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
    };
  }, []);

  const detectPosition = () => {
    if (!('geolocation' in navigator)) {
      setGeo({ status: 'error', message: "La géolocalisation n'est pas disponible sur cet appareil." });
      return;
    }
    setGeo({ status: 'loading' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setGeo({ status: 'ok', lat, lng, link: `https://maps.google.com/?q=${lat},${lng}` });
      },
      (err) => {
        setGeo({
          status: 'error',
          message:
            err.code === err.PERMISSION_DENIED
              ? 'Position refusée. Autorisez la géolocalisation ou précisez votre adresse dans le récapitulatif.'
              : "Impossible de détecter votre position. Réessayez ou précisez votre adresse.",
        });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  const [note, setNote] = useState('');

  // Préparé à l'avance : le lien doit s'ouvrir dès le toucher, sans attente.
  const buildMessage = () => {
    const rows = lines.map(
      (l, i) => `${i + 1}. ${l.product.name} x${l.qty} — ${formatFCFA(l.product.price * l.qty)}`,
    );

    return [
      '🛵 *NOUVELLE COMMANDE — YA BISO DAMAGE* 🍕',
      '',
      '🧾 *Récapitulatif de la commande :*',
      ...rows,
      '',
      `🚚 ${delivery.label}`,
      `💰 *${delivery.isFree ? 'TOTAL' : 'MONTANT DES PRODUITS'} : ${formatFCFA(total)}*`,
      '',
      `👤 Nom du client : ${name.trim()}`,
      `📞 Téléphone : ${phone.trim()}`,
      `📍 Quartier : ${quartier}`,
      geo.status === 'ok' ? `🗺️ Position GPS exacte : ${geo.link}` : '',
      note.trim() ? `📝 Précision : ${note.trim()}` : '',
      `💳 Paiement : ${PAYMENT_METHODS.find((p) => p.id === payment)?.label}`,
      '',
      'Merci de confirmer ma commande, je vous remercie ! 🙏',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const [paying, setPaying] = useState(false);
  // Commande envoyée sur WhatsApp : le panier se vide.
  useEffect(() => {
    const done = () => { clear(); setOpen(false); };
    window.addEventListener('yb-sent', done);
    return () => window.removeEventListener('yb-sent', done);
  }, [clear, setOpen]);
  const [payer, setPayer] = useState('');
  const softpay = payment === 'mtn' || payment === 'airtel';

  const payOnline = async () => {
    if (paying || !supabase) return;
    if (!name.trim() || !phone.trim() || !quartier || !payment) {
      setError('Merci de renseigner votre nom, votre téléphone, votre quartier et le mode de paiement.');
      return;
    }
    setError('');
    setPaying(true);
    const { data, error: payError } = await supabase.functions.invoke('pay', { body: {
      name: name.trim(), phone: phone.trim(), neighborhood: quartier, method: payment, referral,
      softpay, payer: (payer || phone).trim(),
      note: note.trim(),
      gps: geo.status === 'ok' ? geo.link : '',
      items: lines.map((l) => ({ product_id: l.product.id, name: l.product.name, quantity: l.qty })),
    } });
    if (payError || !data?.orderId) {
      setPaying(false);
      setError(data?.error ?? 'Le paiement est indisponible pour le moment. Réessayez dans quelques instants.');
      return;
    }
    try {
      localStorage.setItem(`yb-pay-${data.orderId}`, buildMessage());
      localStorage.setItem('yb-order', data.orderId);
      // La pastille de suivi apparaît en haut après chaque nouvelle commande.
      localStorage.setItem('yb-suivi-place', JSON.stringify({ right: false, y: 0.14 }));
    } catch { /* stockage indisponible */ }
    window.dispatchEvent(new Event('yb-order'));
    track('order');
    await linkOrderPush(data.orderId);
    if (data.url) {
      window.location.href = data.url;
      return;
    }
    // Paiement direct : le client reste sur le site.
    setPaying(false);
    window.dispatchEvent(new CustomEvent('yb-pay', { detail: { orderId: data.orderId, cashOnDelivery: payment === 'cash_on_delivery' } }));
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setQuartier('');
    setPayment('');
    setNote('');
    setGeo({ status: 'idle' });
    setError('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-ink-950/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-ink-900/95 backdrop-blur-2xl border-l border-white/10 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
              <h2 className="font-display font-extrabold text-lg text-white flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-brand-gold" />
                Votre panier
                {lines.length > 0 && (
                  <span className="text-sm font-semibold text-white/50">
                    ({lines.reduce((s, l) => s + l.qty, 0)} article
                    {lines.reduce((s, l) => s + l.qty, 0) > 1 ? 's' : ''})
                  </span>
                )}
              </h2>
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={() => setOpen(false)}
                aria-label="Fermer le panier"
                className="flex h-9 w-9 items-center justify-center rounded-xl glass text-white/70 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {lines.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8 text-center">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-brand-green/20 to-brand-orange/20"
                >
                  <ShoppingBag className="w-9 h-9 text-white/40" />
                </motion.div>
                <p className="font-display font-bold text-white">Votre panier est vide</p>
                <p className="text-sm text-white/50">
                  Ajoutez vos plats préférés depuis le menu et régalez-vous !
                </p>
                <button
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-full bg-gradient-to-r from-brand-green to-brand-orange px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-green/25"
                >
                  Voir le menu
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.div
                        key={l.product.id}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex gap-4 glass rounded-2xl p-3"
                      >
                        <img
                          src={l.product.image}
                          alt={l.product.name}
                          className="h-16 w-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{l.product.name}</p>
                          <p className="text-xs text-brand-gold font-bold mt-0.5">
                            {formatFCFA(l.product.price)}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => remove(l.product.id)}
                              aria-label="Retirer un article"
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-white/80 hover:bg-white/15 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </motion.button>
                            <motion.span
                              key={l.qty}
                              initial={{ scale: 1.3 }}
                              animate={{ scale: 1 }}
                              className="min-w-6 text-center text-sm font-bold text-white"
                            >
                              {l.qty}
                            </motion.span>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => add(l.product)}
                              aria-label="Ajouter un article"
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-r from-brand-green to-brand-orange text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </motion.button>
                            <button
                              onClick={() => remove(l.product.id)}
                              className="ml-auto text-white/30 hover:text-red-400 transition-colors"
                              aria-label="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="customer-name" className="text-xs font-semibold uppercase tracking-wider text-white/60">
                        Nom du client
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex : Jean MBOUSSA"
                        className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-brand-gold/50 focus:outline-none focus:ring-2 focus:ring-brand-gold/20 transition"
                      />
                    </div>

                    <div>
                      <label htmlFor="customer-phone" className="text-xs font-semibold uppercase tracking-wider text-white/60">
                        Téléphone du client
                      </label>
                      <input
                        id="customer-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Ex : 06 123 45 67"
                        className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-brand-gold/50 focus:outline-none focus:ring-2 focus:ring-brand-gold/20 transition"
                      />
                    </div>

                    <div>
                      <label htmlFor="quartier" className="text-xs font-semibold uppercase tracking-wider text-white/60">
                        Quartier de Brazzaville
                      </label>
                      <select
                        id="quartier"
                        value={quartier}
                        onChange={(e) => setQuartier(e.target.value)}
                        className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white focus:border-brand-gold/50 focus:outline-none focus:ring-2 focus:ring-brand-gold/20 transition appearance-none"
                      >
                        <option value="" className="bg-ink-900">
                          Choisissez votre quartier
                        </option>
                        {QUARTIERS.map((q) => (
                          <option key={q} value={q} className="bg-ink-900">
                            {q}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
                        Position GPS
                      </span>
                      {geo.status === 'ok' ? (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-2 flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3"
                        >
                          <Navigation className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                          <div className="text-xs text-emerald-200">
                            <p className="font-semibold">Position détectée !</p>
                            <a
                              href={geo.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline underline-offset-2 hover:text-emerald-100 break-all"
                            >
                              Voir sur Google Maps
                            </a>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={detectPosition}
                          disabled={geo.status === 'loading'}
                          className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-brand-gold/40 bg-brand-gold/10 px-4 py-3 text-sm font-bold text-brand-gold hover:bg-brand-gold/20 transition-colors disabled:opacity-60"
                        >
                          {geo.status === 'loading' ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Détection en cours…
                            </>
                          ) : (
                            <>
                              <MapPin className="w-4 h-4" />
                              Détecter ma position GPS exacte
                            </>
                          )}
                        </motion.button>
                      )}
                      {geo.status === 'error' && (
                        <p className="mt-2 text-xs text-amber-300/90 flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          {geo.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="note" className="text-xs font-semibold uppercase tracking-wider text-white/60">Plus de précision sur votre commande (facultatif)</label>
                      <textarea id="note" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Date et heure souhaitées, goût, sans piment…" className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-base text-white placeholder:text-white/30" />
                    </div>

                    <div>
                      <label htmlFor="referral" className="text-xs font-semibold uppercase tracking-wider text-white/60">ID de parrainage (facultatif)</label>
                      <input id="referral" value={referral} onChange={(e) => changeReferral(e.target.value)} placeholder="Ex : YB1A2B3C" className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-base text-white placeholder:text-white/30" />
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
                        Mode de paiement
                      </span>
                      <button type="button" aria-expanded={showPayments} onClick={() => setShowPayments(!showPayments)} className="mt-2 flex w-full items-center justify-between rounded-xl border border-brand-gold/40 bg-brand-gold/10 px-4 py-3 text-sm font-bold text-brand-gold">
                        <span>{PAYMENT_METHODS.find((p) => p.id === payment)?.label ?? 'Choisir le mode de paiement'}</span>
                        <span>{showPayments ? '▲' : '▼'}</span>
                      </button>
                      {showPayments && <div className="mt-2 grid grid-cols-1 gap-2">
                        {PAYMENT_METHODS.map((p) => {
                          const Icon = PAYMENT_ICONS[p.id];
                          const selected = payment === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => { setPayment(p.id); setShowPayments(false); }}
                              className={`relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-left transition-all duration-300 ${
                                selected
                                  ? 'border border-brand-gold/50 bg-brand-gold/10 text-white'
                                  : 'border border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                              }`}
                            >
                              <Icon
                                className={`w-5 h-5 ${selected ? 'text-brand-gold' : 'text-white/40'}`}
                              />
                              {p.label}
                              {selected && (
                                <motion.span
                                  layoutId="payment-check"
                                  className="ml-auto h-2 w-2 rounded-full bg-brand-gold shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>}
                      {payment === 'cash_on_delivery' ? <p className="mt-2 text-xs text-emerald-200">Aucun paiement en ligne : réglez le montant des produits en espèces à la réception. Les frais de livraison restent à régler séparément au livreur.</p> : <p className="mt-2 text-xs text-white/45">La disponibilité dépend de votre pays. Vous confirmez votre choix sur la page SasPay.</p>}
                    </div>
                  </div>

                <div className="-mx-6 -mb-5 border-t border-white/8 px-6 py-5 space-y-4 bg-ink-950/60">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-white/60">
                      <span>Sous-total</span>
                      <span>{formatFCFA(total)}</span>
                    </div>
                    <div
                      className={`rounded-xl border px-3 py-3 ${
                        delivery.isFree
                          ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300'
                          : 'border-brand-gold/30 bg-brand-gold/10 text-brand-gold'
                      }`}
                    >
                      <div className="flex items-start gap-2 font-semibold">
                        <Truck className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{delivery.label}</span>
                      </div>
                      <p className="mt-1 pl-6 text-xs text-white/55">{delivery.helper}</p>
                    </div>
                    <p className="text-xs text-white/70">
                      {lines.some((l) => l.product.id === 20) ? 'Gâteau événementiel : sur commande, nous convenons de la date avec vous.'
                        : lines.some((l) => prepDelay(l.product) === 'Sur réservation') ? 'Plats des délices de Jolvie : sur réservation, nous convenons de l’heure avec vous.'
                        : lines.some((l) => l.product.category === 'patisserie') ? 'Délai : livré en 3 h (préparation de la pâtisserie).'
                        : 'Délai : livraison en 45 min.'}
                    </p>
                    <div className="flex justify-between font-display text-lg font-extrabold text-white pt-1">
                      <span>{delivery.isFree ? 'Total' : 'Total hors livraison'}</span>
                      <span className="text-gradient-brand animate-gradient-x">
                        {formatFCFA(total)}
                      </span>
                    </div>
                  </div>

                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-1.5 text-xs text-amber-300"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      {error}
                    </motion.p>
                  )}

                  {!isOnline && (
                    <p role="status" className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-3 text-xs text-amber-200">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      Connexion Internet requise pour passer commande. Vous pouvez continuer à consulter le menu et préparer votre panier hors connexion.
                    </p>
                  )}

                  {softpay && (
                    <div>
                      <label htmlFor="payer" className="text-xs font-semibold uppercase tracking-wider text-white/60">Numéro {payment === 'mtn' ? 'MTN MoMo' : 'Airtel Money'} qui paie</label>
                      <input id="payer" type="tel" inputMode="tel" value={payer || phone} onChange={(e) => setPayer(e.target.value)} placeholder="06 123 45 67" className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-base text-white placeholder:text-white/30" />
                    </div>
                  )}

                  <CartNotifications />

                  <button type="button" onClick={() => void payOnline()} disabled={!isOnline || paying} className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-brand-green via-emerald-600 to-brand-orange px-6 py-4 font-display text-sm font-bold text-white disabled:opacity-50">
                    <Send className="w-5 h-5" />
                    {!isOnline ? 'Commande indisponible hors connexion' : paying ? 'Envoi de la demande…' : payment === 'cash_on_delivery' ? `Commander – ${formatFCFA(total)} à la livraison` : `Payer ${formatFCFA(total)} et commander`}
                  </button>
                  {!delivery.isFree && <p className="text-xs text-amber-200">{payment === 'cash_on_delivery' ? 'Les produits se règlent en espèces à la réception. Les frais de livraison se règlent séparément au livreur.' : 'Le paiement en ligne couvre les produits. La livraison se règle à la réception.'}</p>}

                  <div className="flex items-center justify-between text-xs">
                    <button
                      onClick={clear}
                      className="text-white/40 hover:text-red-400 transition-colors underline underline-offset-2"
                    >
                      Vider le panier
                    </button>
                    <button
                      onClick={resetForm}
                      className="text-white/40 hover:text-white/70 transition-colors underline underline-offset-2"
                    >
                      Réinitialiser le formulaire
                    </button>
                  </div>
                </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
