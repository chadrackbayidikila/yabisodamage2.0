import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-requested-with', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin', 'Content-Type': 'application/json' };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
const API = 'https://api.saspay.me/api/v1';
const SITE = 'https://yabisodamage.pages.dev';
const METHODS = ['mtn', 'airtel', 'orange', 'card', 'wave', 'moov', 'crypto', 'other'];
const OK = ['SUCCESS', 'PAID', 'COMPLETED'];
const KO = ['FAILED', 'CANCELLED', 'CANCELED', 'EXPIRED', 'REJECTED'];
const text = (v: unknown, n = 80) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const apiError = (json: Record<string, unknown>, fallback: string) => {
  const error = json.error;
  const errorObject = error && typeof error === 'object' ? error as Record<string, unknown> : null;
  const validation = errorObject ? Object.values(errorObject).flat().find((value): value is string => typeof value === 'string') : null;
  const message = errorObject && typeof errorObject.message === 'string' ? errorObject.message : validation;
  return message || fallback;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return reply({});
  if (req.method !== 'POST') return reply({ error: 'Méthode refusée' }, 405);
  const key = Deno.env.get('SASPAY_API_KEY');
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const b = await req.json().catch(() => ({}));
  const get = async (path: string) => {
    const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${key}` } });
    const json = await res.json().catch(() => ({}));
    const d = json.data ?? json;
    console.log('saspay', path.split('/')[1], res.status, JSON.stringify(d).slice(0, 1500));
    return { ok: res.ok, d };
  };

  if (b.action === 'verify') {
    if (!key) return reply({ error: 'Vérification du paiement indisponible.' });
    const orderId = text(b.orderId, 40);
    const { data: order } = await db.from('order_requests').select('payment_status').eq('id', orderId).maybeSingle();
    if (order?.payment_status === 'paid') return reply({ paid: true });
    const { data: s } = await db.from('payment_sessions').select('session_id,amount').eq('order_id', orderId).maybeSingle();
    if (!s) return reply({ paid: false });
    // Paiement direct : 'tx:<id>'. Sinon, la session de checkout donne la transaction.
    let txId = s.session_id.startsWith('tx:') ? s.session_id.slice(3) : '';
    if (!txId) {
      const session = await get(`/checkout-sessions/${encodeURIComponent(s.session_id)}/status/`);
      txId = session.ok ? (session.d.transaction_id ?? '') : '';
    }
    if (!txId) return reply({ paid: false });
    const tx = await get(`/payments/${encodeURIComponent(txId)}/verify/`);
    const status = String(tx.d.status).toUpperCase();
    const amount = tx.d.amount;
    if (!tx.ok || !OK.includes(status) || (amount != null && Number(amount) !== s.amount)) return reply({ paid: false, failed: tx.ok && KO.includes(status) });
    const { data: changed } = await db.from('order_requests').update({ payment_status: 'paid' }).eq('id', orderId).neq('payment_status', 'paid').select('id');
    if (changed?.length) await db.rpc('notify_payment', { p_order: orderId });
    return reply({ paid: true });
  }

  const name = text(b.name), phone = text(b.phone, 30), neighborhood = text(b.neighborhood, 60);
  const method = b.method === 'cash_on_delivery' ? 'cash_on_delivery' : METHODS.includes(b.method) ? b.method : '';
  const lines = Array.isArray(b.items) ? b.items.slice(0, 40) : [];
  if (!name || !phone || !neighborhood || !method || !lines.length) return reply({ error: 'Informations incomplètes.' });
  if (method !== 'cash_on_delivery' && !key) return reply({ error: 'Paiement en ligne non configuré.' });
  // SoftPay seulement si le site l'a demandé (les anciennes versions gardent le checkout).
  const soft = b.softpay === true && (method === 'mtn' || method === 'airtel');
  let payer = '';
  if (soft) {
    let digits = text(b.payer, 30).replace(/\D/g, '');
    if (digits.startsWith('00242')) digits = digits.slice(5);
    else if (digits.startsWith('242')) digits = digits.slice(3);
    if (!/^0\d{8}$/.test(digits)) return reply({ error: 'Numéro de paiement invalide. Exemple : 06 123 45 67.' });
    payer = `+242${digits}`;
  }
  const { data: prices } = await db.from('product_prices').select('product_id,price_xaf,category');
  const { data: off } = await db.from('product_availability').select('product_id').eq('available', false);
  const items = [] as { product_id: number; name: string; unit_price_xaf: number; quantity: number }[];
  for (const l of lines) {
    const p = prices?.find((x) => x.product_id === l.product_id);
    const quantity = Number(l.quantity);
    if (!p || !Number.isInteger(quantity) || quantity < 1 || quantity > 50 || off?.some((o) => o.product_id === p.product_id)) return reply({ error: 'Un produit du panier est indisponible.' });
    items.push({ product_id: p.product_id, name: text(l.name), unit_price_xaf: p.price_xaf, quantity });
  }
  const total = items.reduce((sum, i) => sum + i.unit_price_xaf * i.quantity, 0);
  if (total < 200) return reply({ error: 'SasPay exige un paiement minimum de 200 FCFA. Ajoutez un article ou commandez sur WhatsApp.' });
  const gps = text(b.gps, 200);
  const { data: order, error } = await db.from('order_requests').insert({
    customer_name: name, customer_phone: phone, neighborhood, gps_url: gps.startsWith('https://maps.google.com/') ? gps : null,
    payment_method: method, items, subtotal_xaf: total, delivery_label: 'Livraison : À calculer selon le quartier', status: 'received', payment_status: 'unpaid', source: 'whatsapp', referral_code: text(b.referral, 8) || null,
    customer_note: text(b.note, 500) || null,
  }).select('id,payment_status').single();
  if (error || !order) { console.error(error); return reply({ error: 'Commande non enregistrée.' }); }
  // Mode d'essai temporaire : commande déjà marquée payée par la base, aucun appel à SasPay.
  if (method === 'cash_on_delivery') return reply({ orderId: order.id, paymentDueOnDelivery: true });
  if (order.payment_status === 'paid') return reply({ orderId: order.id });
  const email = 'chadrackbayidikila150@gmail.com';
  const words = name.split(/\s+/);
  const first_name = words[0];
  const last_name = words.slice(1).join(' ') || words[0];
  const common = { amount: total.toFixed(2), currency: 'XAF', description: 'Commande YA BISO DAMAGE' };
  const res = await fetch(`${API}${soft ? '/payments/softpay/' : '/checkout-sessions/'}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': order.id },
    body: JSON.stringify(soft
      ? { ...common, country: 'CG', network: `${method}_cg`, customer: { email, phone: payer, first_name, last_name } }
      : { ...common, customer_name: name, customer_email: email, return_url: `${SITE}/?pay=${order.id}` }),
  });
  const json = await res.json().catch(() => ({}));
  const d = json.data ?? json;
  if (!res.ok || !d.id || (!soft && !d.checkout_url)) {
    console.error('saspay create', res.status, JSON.stringify(json).slice(0, 1500));
    return reply({ error: apiError(json, 'SasPay n’a pas pu lancer le paiement. Réessayez.') });
  }
  await db.from('payment_sessions').insert({ order_id: order.id, session_id: soft ? `tx:${d.id}` : String(d.id), amount: total });
  return reply({ url: d.checkout_url || undefined, orderId: order.id });
});
