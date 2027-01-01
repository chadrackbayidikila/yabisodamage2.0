import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-api-version',
  'Content-Type': 'application/json',
};
const reply = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: cors });

const validEndpoint = (value: unknown) =>
  typeof value === 'string' &&
  /^https:\/\/(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//.test(value);

function localParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Brazzaville',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return { day: `${get('year')}-${get('month')}-${get('day')}`, hour: Number(get('hour')) };
}

function easterSunday(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}
const isoDay = (date: Date) => date.toISOString().slice(0, 10);
function holidayFor(day: string) {
  const year = Number(day.slice(0, 4));
  const easter = easterSunday(year);
  const easterMonday = new Date(easter.getTime() + 86400000);
  const fixed: Record<string, string> = {
    [`${year}-01-01`]: 'Nouvel An',
    [`${year}-05-01`]: 'Fête du Travail',
    [`${year}-06-10`]: 'Journée de la réconciliation',
    [`${year}-08-15`]: 'Fête de l’Indépendance',
    [`${year}-11-01`]: 'Toussaint',
    [`${year}-12-25`]: 'Noël',
  };
  if (fixed[day]) return fixed[day];
  const ascension = new Date(easter.getTime() + 39 * 86400000);
  const pentecostMonday = new Date(easter.getTime() + 50 * 86400000);
  if (day === isoDay(easterMonday)) return 'Lundi de Pâques';
  if (day === isoDay(ascension)) return 'Ascension';
  if (day === isoDay(pentecostMonday)) return 'Lundi de Pentecôte';
  return null;
}

const regular: Record<number, Array<{ title: string; body: string }>> = {
  9: [
    { title: '☀️ Bonjour Brazzaville !', body: 'Votre journée mérite un bon départ. Découvrez les gourmandises et petits-déjeuners disponibles sur YA BISO DAMAGE.' },
    { title: '🥐 Le plaisir du matin', body: 'Un petit creux ? Faites-vous plaisir ce matin avec YA BISO DAMAGE. Votre prochaine gourmandise vous attend !' },
    { title: '🌞 Réveillez vos papilles', body: 'Commencez la journée du bon côté : choisissez votre petit-déjeuner sur YA BISO DAMAGE.' },
    { title: '💚 Bonjour et bon appétit !', body: 'Une matinée réussie commence par une bonne pause gourmande. Découvrez notre sélection du jour.' },
  ],
  13: [
    { title: '🧊 La pause fraîcheur !', body: 'Besoin de vous rafraîchir ? Commandez votre boisson préférée sur YA BISO DAMAGE.' },
    { title: '🥤 Un peu de fraîcheur ?', body: 'Jus, sodas et boissons fraîches : faites votre choix et profitez de votre pause avec YA BISO DAMAGE.' },
    { title: '☀️ Il fait chaud à Brazzaville !', body: 'Offrez-vous une boisson bien fraîche. Retrouvez les boissons disponibles sur YA BISO DAMAGE.' },
    { title: '🍹 Votre pause vous attend', body: 'La pause de l’après-midi est encore meilleure avec une boisson fraîche livrée par YA BISO DAMAGE.' },
  ],
  19: [
    { title: '🌙 Et si on dînait ?', body: 'Nos restaurants partenaires approchent de la fermeture. Passez votre dernière commande de la journée sur YA BISO DAMAGE.' },
    { title: '🍽️ Ce soir, faites-vous plaisir', body: 'Envie d’un bon plat pour terminer la journée ? Découvrez les plats encore disponibles sur YA BISO DAMAGE.' },
    { title: '⏰ Dernier appel gourmand !', body: 'Les cuisines de nos partenaires vont bientôt fermer. N’attendez pas pour commander votre dîner.' },
    { title: '🌃 Votre dîner en quelques clics', body: 'Terminez la journée avec un bon repas. Consultez les plats disponibles et commandez sur YA BISO DAMAGE.' },
  ],
};

function celebrationFor(day: string) {
  if (day.endsWith('-03-08')) return 'Journée internationale des droits des femmes';
  if (day.endsWith('-11-28')) return 'Fête de la République';
  if (day.endsWith('-12-31')) return 'Réveillon du Nouvel An';
  return null;
}

function chooseMessage(day: string, slot: number, holiday: string | null, celebration: string | null) {
  const year = Number(day.slice(0, 4));
  const month = day.slice(5, 7), date = day.slice(8, 10);
  const festive = holiday === 'Noël' || holiday === 'Nouvel An' || celebration === 'Réveillon du Nouvel An' || day === isoDay(easterSunday(year));
  let pool: Array<{ title: string; body: string }>;
  if (festive) {
    pool = [
      { title: `🎉 Joyeuse fête : ${holiday} !`, body: 'Toute l’équipe YA BISO DAMAGE vous souhaite une merveilleuse journée. Célébrez avec vos proches et régalez-vous !' },
      { title: `💚 YA BISO DAMAGE vous souhaite une belle fête !`, body: `En ce jour de ${holiday}, partagez de bons moments et profitez de nos gourmandises disponibles.` },
      { title: `🥳 Très belle journée de ${holiday} !`, body: 'Que cette fête soit remplie de joie, de partage et de bons repas. Nous sommes heureux de vous accompagner.' },
    ];
  } else if (holiday) {
    pool = [
      { title: `🇨🇬 Bonne fête : ${holiday} !`, body: 'Profitez pleinement de ce jour férié. Faites-vous plaisir et commandez vos envies sur YA BISO DAMAGE.' },
      { title: '🌟 Profitez bien de votre jour férié !', body: `C’est ${holiday} : accordez-vous une pause et laissez YA BISO DAMAGE vous régaler.` },
      { title: '💚 Un jour spécial, un bon repas !', body: `En cette journée de ${holiday}, profitez de vos proches et découvrez les plats disponibles chez nos partenaires.` },
    ];
  } else if (celebration) {
    pool = [
      { title: `🎉 Belle journée de ${celebration} !`, body: 'Toute l’équipe YA BISO DAMAGE vous souhaite une belle journée. Profitez-en pour partager un bon repas.' },
      { title: '💚 YA BISO DAMAGE célèbre cette journée avec vous', body: `À l’occasion de ${celebration}, nous vous envoyons nos meilleures pensées et une invitation gourmande.` },
      { title: '✨ Une journée spéciale à Brazzaville', body: `Célébrez ${celebration} avec vos proches et découvrez les gourmandises disponibles sur YA BISO DAMAGE.` },
    ];
  } else {
    pool = regular[slot] ?? regular[13];
  }
  const dayNumber = Math.floor((Date.UTC(year, Number(month) - 1, Number(date)) - Date.UTC(year, 0, 1)) / 86400000);
  const slotOffset = slot === 9 ? 0 : slot === 13 ? 1 : 2;
  return pool[(dayNumber + slotOffset) % pool.length];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return reply({});
  if (req.method !== 'POST') return reply({ error: 'Méthode refusée' }, 405);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const body = await req.json().catch(() => ({}));

  if (body.action === 'subscribe') {
    const subscription = body.subscription;
    if (!subscription || !validEndpoint(subscription.endpoint) || JSON.stringify(subscription).length > 4000) {
      return reply({ error: 'Abonnement invalide' }, 400);
    }
    const { error } = await db.from('promo_subscribers').upsert({
      endpoint: subscription.endpoint,
      subscription,
    }, { onConflict: 'endpoint' });
    return error ? reply({ error: 'Enregistrement impossible' }, 500) : reply({ subscribed: true });
  }

  if (body.action === 'status') {
    const endpoint = typeof body.endpoint === 'string' ? body.endpoint : '';
    if (!validEndpoint(endpoint)) return reply({ error: 'Abonnement invalide' }, 400);
    const { data } = await db.from('promo_subscribers').select('endpoint').eq('endpoint', endpoint).maybeSingle();
    return reply({ subscribed: Boolean(data) });
  }

  if (body.action === 'unsubscribe') {
    const endpoint = typeof body.endpoint === 'string' ? body.endpoint : '';
    if (!validEndpoint(endpoint)) return reply({ error: 'Abonnement invalide' }, 400);
    const { error } = await db.from('promo_subscribers').delete().eq('endpoint', endpoint);
    return error ? reply({ error: 'Désactivation impossible' }, 500) : reply({ unsubscribed: true });
  }

  const { day, hour } = localParts();
  const slot = Number(body.slot || hour);
  if (![9, 13, 19].includes(slot) || hour !== slot) {
    return reply({ skipped: true, reason: 'Hors de la plage horaire prévue' }, 200);
  }

  const now = new Date().toISOString();
  let { error: claimError } = await db.from('promo_log').insert({ day, slot, locked_at: now });
  if (claimError?.code === '23505') {
    const { data: existing } = await db.from('promo_log').select('locked_at,sent_at').eq('day', day).eq('slot', slot).maybeSingle();
    if (existing?.sent_at) return reply({ skipped: true, reason: 'Déjà envoyé' });
    const staleBefore = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    if (!existing?.locked_at || existing.locked_at < staleBefore) {
      let claimQuery = db.from('promo_log').update({ locked_at: now, last_error: null })
        .eq('day', day).eq('slot', slot).is('sent_at', null);
      if (existing?.locked_at) claimQuery = claimQuery.eq('locked_at', existing.locked_at);
      else claimQuery = claimQuery.is('locked_at', null);
      const { data: claimed } = await claimQuery.select('day').maybeSingle();
      if (!claimed) return reply({ skipped: true, reason: 'Envoi déjà en cours' });
      claimError = null;
    } else {
      return reply({ skipped: true, reason: 'Envoi déjà traité ou en cours' });
    }
  }
  if (claimError) return reply({ error: 'Impossible de réserver cet envoi' }, 500);

  const { data: keys } = await db.from('push_config').select('public_key,private_key').eq('id', true).maybeSingle();
  if (!keys?.public_key || !keys?.private_key) {
    await db.from('promo_log').update({ locked_at: null, last_error: 'Clés VAPID indisponibles' }).eq('day', day).eq('slot', slot);
    return reply({ error: 'Notifications indisponibles' }, 503);
  }
  const { data: subscribers, error: subscribersError } = await db.from('promo_subscribers').select('endpoint,subscription');
  if (subscribersError) {
    await db.from('promo_log').update({ locked_at: null, last_error: subscribersError.message }).eq('day', day).eq('slot', slot);
    return reply({ error: 'Liste des abonnés indisponible' }, 500);
  }
  if (!subscribers?.length) {
    await db.from('promo_log').update({ sent_at: now, sent_count: 0, locked_at: null, last_error: null }).eq('day', day).eq('slot', slot);
    return reply({ sent: 0, reason: 'Aucun client abonné' });
  }

  webpush.setVapidDetails('mailto:chadrackbayidikila150@gmail.com', keys.public_key, keys.private_key);
  const holiday = holidayFor(day);
  const celebration = celebrationFor(day);
  const message = chooseMessage(day, slot, holiday, celebration);
  const results = await Promise.allSettled(subscribers.map((subscriber) =>
    webpush.sendNotification(subscriber.subscription as never, JSON.stringify({
      title: message.title,
      body: message.body,
      url: '/',
      tag: `yabiso-promo-${day}-${slot}`,
    }), { TTL: 3600, urgency: 'normal' })
  ));
  let delivered = 0;
  const expired: string[] = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') delivered++;
    else {
      const status = Number((result.reason as { statusCode?: number })?.statusCode);
      if (status === 404 || status === 410) expired.push(subscribers[index].endpoint);
    }
  });
  for (const endpoint of expired) await db.from('promo_subscribers').delete().eq('endpoint', endpoint);

  if (delivered > 0 || subscribers.length === 0) {
    await db.from('promo_log').update({
      sent_at: new Date().toISOString(), sent_count: delivered,
      title: message.title, body: message.body, locked_at: null, last_error: null,
    }).eq('day', day).eq('slot', slot);
  } else {
    await db.from('promo_log').update({
      locked_at: null, last_error: 'Échec de livraison à tous les abonnés',
      title: message.title, body: message.body,
    }).eq('day', day).eq('slot', slot);
  }
  return reply({ sent: delivered, failed: results.length - delivered, holiday, celebration });
});
