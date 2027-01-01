import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-api-version', 'Content-Type': 'application/json' };
const out = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: cors });
const validEndpoint = (v: unknown) => typeof v === 'string' && /^https:\/\/(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//.test(v);
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return out({});
  if (req.method !== 'POST') return out({ error: 'Méthode refusée' }, 405);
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
  async function dispatch(id: string) {
    const stale = new Date(Date.now() - 120000).toISOString();
    const { data: event } = await db.from('notification_outbox')
      .update({ locked_at: new Date().toISOString() }).eq('id', id).is('sent_at', null)
      .or(`locked_at.is.null,locked_at.lt.${stale}`)
      .select('id,audience,order_id,title,body').maybeSingle();
    if (!event) return false;
    let targets: { subscription: unknown; endpoint?: string }[] = [];
    if (event.audience === 'admin') {
      const { data } = await db.from('admin_push').select('endpoint,subscription');
      targets = (data || []).map((x) => ({ endpoint: x.endpoint, subscription: x.subscription }));
    } else if (event.order_id) {
      const { data } = await db.from('order_push').select('subscription').eq('order_id', event.order_id).maybeSingle();
      if (data?.subscription) targets = [{ subscription: data.subscription }];
    }
    if (!targets.length) {
      await db.from('notification_outbox').update({ locked_at: null }).eq('id', event.id).is('sent_at', null);
      return false;
    }
    const targetUrl = event.audience === 'admin' ? '/#admin' : '/';
    const results = await Promise.allSettled(targets.map((x) => send(x.subscription, event.title, event.body, targetUrl)));
    const delivered = results.filter((x) => x.status === 'fulfilled').length;
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      if (result.status === 'rejected' && [404, 410].includes(Number((result.reason as { statusCode?: number })?.statusCode))) {
        if (event.audience === 'customer' && event.order_id) await db.from('order_push').delete().eq('order_id', event.order_id);
        else if (targets[i].endpoint) await db.from('admin_push').delete().eq('endpoint', targets[i].endpoint!);
      }
    }
    await db.from('notification_outbox').update({
      sent_at: delivered ? new Date().toISOString() : null,
      locked_at: null,
      last_error: delivered ? null : 'Push delivery failed',
    }).eq('id', event.id);
    return delivered > 0;
  }
  if (b.action === 'key') return out({ key: keys.public_key });
  if (b.action === 'admin-subscribe') {
    if (!(await owner())) return out({ error: 'Accès refusé' }, 403);
    const sub = b.subscription;
    if (!sub || !validEndpoint(sub.endpoint) || JSON.stringify(sub).length > 2000) return out({ error: 'Abonnement invalide' }, 400);
    const { error } = await db.from('admin_push').upsert({ endpoint: sub.endpoint, subscription: sub }, { onConflict: 'endpoint' });
    if (error) return out({ error: 'Enregistrement impossible' }, 500);
    const { data: pending } = await db.from('notification_outbox').select('id').eq('audience', 'admin').is('sent_at', null).limit(20);
    for (const item of pending || []) await dispatch(item.id);
    return out({ subscribed: true });
  }
  if (b.action === 'test-admin') {
    if (!(await owner())) return out({ error: 'Accès refusé' }, 403);
    const { data } = await db.from('admin_push').select('subscription');
    if (!data?.length) return out({ error: 'Aucun appareil administrateur abonné' }, 409);
    const results = await Promise.allSettled(data.map((x) => send(x.subscription, '🔔 Test YA BISO DAMAGE', 'Les notifications de votre application sont opérationnelles.', '/#admin')));
    return out({ sent: results.some((x) => x.status === 'fulfilled') });
  }
  if (b.action === 'test-customer-android') {
    if (!(await owner())) return out({ error: 'Accès refusé' }, 403);
    const { data, error } = await db.from('order_push').select('subscription');
    if (error) return out({ error: 'Lecture des abonnements impossible' }, 500);
    const byEndpoint = new Map<string, unknown>();
    for (const row of data || []) {
      const sub = row.subscription as { endpoint?: string } | null;
      if (sub?.endpoint?.startsWith('https://fcm.googleapis.com/')) byEndpoint.set(sub.endpoint, sub);
    }
    const targets = [...byEndpoint.values()];
    if (!targets.length) return out({ error: 'Aucun abonnement Android FCM trouvé', sent: false }, 409);
    const results = await Promise.allSettled(targets.map((sub) =>
      send(sub, '🔔 Test notifications YA BISO DAMAGE', 'Test Android : si tu vois ce message sans avoir rouvert l’application, les notifications en arrière-plan fonctionnent.', '/')
    ));
    const accepted = results.filter((result) => result.status === 'fulfilled').length;
    return out({ sent: accepted > 0, targets: targets.length, accepted, rejected: targets.length - accepted });
  }
  if (b.action === 'dispatch' && typeof b.eventId === 'string') return out({ sent: await dispatch(b.eventId) });
  return out({ error: 'Demande refusée' }, 400);
});
