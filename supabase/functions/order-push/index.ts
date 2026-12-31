import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Content-Type': 'application/json' };
const out = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: cors });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return out({});
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const b = await req.json().catch(() => ({}));
  const { data: keys } = await db.from('push_config').select('public_key,private_key').eq('id', true).maybeSingle();
  if (!keys) return out({ error: 'Push indisponible' }, 503);
  webpush.setVapidDetails('mailto:chadrackbayidikila150@gmail.com', keys.public_key, keys.private_key);
  const owner = async () => {
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token) return false;
    const { data, error } = await db.auth.getUser(token);
    return !error && data.user?.email?.toLowerCase() === 'chadrackbayidikila150@gmail.com';
  };
  const send = (sub: unknown, title: string, body: string, url = '/') =>
    webpush.sendNotification(sub as never, JSON.stringify({ title, body, url }), { TTL: 3600, urgency: 'high' });

  if (b.action === 'key') return out({ key: keys.public_key });

  if (b.action === 'admin-subscribe') {
    if (!(await owner())) return out({ error: 'Accès refusé' }, 403);
    const sub = b.subscription;
    if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || JSON.stringify(sub).length > 2000) return out({ error: 'Abonnement invalide' }, 400);
    const { error } = await db.from('admin_push').upsert({ endpoint: sub.endpoint, subscription: sub }, { onConflict: 'endpoint' });
    if (error) return out({ error: 'Enregistrement impossible' }, 500);
    const { data: pending } = await db.from('notification_outbox').select('id').eq('audience', 'admin').is('sent_at', null).limit(20);
    for (const item of pending || []) await dispatch(item.id);
    return out({ subscribed: true });
  }

  async function dispatch(id: string) {
    const { data: event } = await db.from('notification_outbox').select('*').eq('id', id).is('sent_at', null).maybeSingle();
    if (!event) return false;
    let subscriptions: { subscription: unknown; endpoint?: string }[] = [];
    if (event.audience === 'admin') {
      const { data } = await db.from('admin_push').select('endpoint,subscription');
      subscriptions = (data || []).map((x) => ({ endpoint: x.endpoint, subscription: x.subscription }));
    } else if (event.order_id) {
      const { data } = await db.from('order_push').select('subscription').eq('order_id', event.order_id).maybeSingle();
      if (data?.subscription) subscriptions = [{ subscription: data.subscription }];
    }
    if (!subscriptions.length) return false;
    const results = await Promise.allSettled(subscriptions.map((x) => send(x.subscription, event.title, event.body)));
    const delivered = results.filter((x) => x.status === 'fulfilled').length;
    if (delivered) await db.from('notification_outbox').update({ sent_at: new Date().toISOString(), locked_at: null }).eq('id', id).is('sent_at', null);
    else await db.from('notification_outbox').update({ last_error: 'Push delivery failed', locked_at: null }).eq('id', id);
    return delivered > 0;
  }

  if (b.action === 'dispatch' && typeof b.eventId === 'string') return out({ sent: await dispatch(b.eventId) });

  if (b.action === 'test-admin') {
    if (!(await owner())) return out({ error: 'Accès refusé' }, 403);
    const { data } = await db.from('admin_push').select('subscription');
    const results = await Promise.allSettled((data || []).map((x) => send(x.subscription, '🔔 Test YA BISO DAMAGE', 'Les notifications de votre application sont opérationnelles.', '/#admin')));
    return out({ sent: results.some((x) => x.status === 'fulfilled') });
  }
  return out({ error: 'Demande refusée' }, 400);
});