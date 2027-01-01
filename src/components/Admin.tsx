import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, Download, Eye, LogOut, Mail, RefreshCw, ShieldCheck, ShoppingBag, TrendingUp, Lock, Star, Package, Users } from 'lucide-react';
import { isRecoveryLink, supabase } from '@/lib/stats';
import AdminCatalog from '@/components/AdminCatalog';
import AdminReferrals from '@/components/AdminReferrals';

type StatRow = { kind: 'order' | 'visit' | 'install'; jour: number; semaine: number; mois: number; annee: number };
type Period = 'jour' | 'semaine' | 'mois' | 'annee';
type HistoryRow = { year: number; kind: 'order' | 'visit' | 'install'; total: number };
type OrderRow = { id: string; created_at: string; customer_name: string; customer_phone: string | null; neighborhood: string; payment_method: string; items: { name: string; quantity: number }[]; subtotal_xaf: number; status: 'received' | 'confirmed' | 'preparing' | 'delivering' | 'delivered' | 'cancelled'; payment_status: 'unpaid' | 'paid' | 'refunded'; customer_note?: string | null };
const ORDER_STATUSES: { value: OrderRow['status']; label: string }[] = [
  { value: 'received', label: 'Reçue' }, { value: 'confirmed', label: 'Confirmée' },
  { value: 'preparing', label: 'En préparation' }, { value: 'delivering', label: 'En livraison' },
  { value: 'delivered', label: 'Livrée' }, { value: 'cancelled', label: 'Annulée' },
];
const money = (amount: number) => amount.toLocaleString('fr-FR') + ' FCFA';

const OWNER_EMAIL = 'chadrackbayidikila150@gmail.com';
const SITE_URL = 'https://yabisodamage.pages.dev';
const PERIODS: { id: Period; label: string }[] = [
  { id: 'jour', label: "Aujourd'hui" },
  { id: 'semaine', label: 'Cette semaine' },
  { id: 'mois', label: 'Ce mois' },
  { id: 'annee', label: 'Cette année' },
];
const button = 'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-orange-600 px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50';
const field = 'w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-emerald-400';

function Metric({ title, value, hint, icon: Icon, onClick }: { title: string; value: number | string; hint: string; icon: typeof Eye; onClick?: () => void }) {
  return <article onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={(event) => { if (event.key === 'Enter') onClick?.(); }} className={'glass rounded-2xl p-4 sm:p-5' + (onClick ? ' cursor-pointer ring-1 ring-emerald-400/40 active:scale-95' : '')}>
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-white/60">{title}</p>
      <span className="rounded-xl bg-white/5 p-2 text-emerald-300"><Icon className="h-5 w-5" /></span>
    </div>
    <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">{value}</p>
    <p className="mt-1 text-xs text-white/45">{hint}</p>
  </article>;
}

type Tab = 'accueil' | 'commandes' | 'plats' | 'produits' | 'parrains';
const TABS: { id: Tab; label: string; icon: typeof Eye }[] = [
  { id: 'accueil', label: 'Accueil', icon: TrendingUp },
  { id: 'commandes', label: 'Commandes', icon: ShoppingBag },
  { id: 'plats', label: 'Meilleurs plats', icon: Star },
  { id: 'produits', label: 'Produits', icon: Package },
  { id: 'parrains', label: 'Parrains', icon: Users },
];

export default function Admin() {
  const [tab, setTab] = useState<Tab>('accueil');
  const openTab = (next: Tab) => { setTab(next); window.scrollTo(0, 0); };
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [resetRequested, setResetRequested] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(isRecoveryLink);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rows, setRows] = useState<StatRow[] | null>(null);
  const [historyRows, setHistoryRows] = useState<HistoryRow[]>([]);
  const [historyYear, setHistoryYear] = useState('all');
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [period, setPeriod] = useState<Period>('jour');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const owner = sessionEmail?.toLowerCase() === OWNER_EMAIL;

  const load = useCallback(async () => {
    if (!supabase || !owner) return;
    setLoading(true);
    setError('');
    const [{ data, error: queryError }, { data: history, error: historyError }] = await Promise.all([
      supabase.rpc('dashboard_stats'),
      supabase.rpc('dashboard_stats_history'),
    ]);
    if (queryError || historyError) {
      setRows(null);
      setError("Les statistiques n'ont pas pu être chargées. Vérifie les droits Supabase et la connexion.");
    } else {
      setRows((data ?? []) as StatRow[]);
      setHistoryRows((history ?? []) as HistoryRow[]);
      setUpdatedAt(new Date());
    }
    setLoading(false);
  }, [owner]);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSessionEmail(data.session?.user.email?.toLowerCase() ?? null);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setSessionEmail(session?.user.email?.toLowerCase() ?? null);
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  const loadOrders = useCallback(async () => {
    if (!supabase || !owner) return;
    setOrdersLoading(true);
    setOrdersError('');
    const { data, error: queryError } = await supabase.from('order_requests').select('*').order('created_at', { ascending: false }).limit(100);
    if (queryError) setOrdersError('Impossible de charger les commandes.');
    else setOrders((data ?? []) as OrderRow[]);
    setOrdersLoading(false);
  }, [owner]);

  const updateOrder = async (id: string, changes: Partial<Pick<OrderRow, 'status' | 'payment_status'>>) => {
    if (!supabase) return;
    const { error: updateError } = await supabase.from('order_requests').update(changes).eq('id', id);
    if (updateError) { setOrdersError("La modification n'a pas été enregistrée."); return; }
    await loadOrders();
  };

  useEffect(() => {
    if (!owner || !supabase) { setOrders([]); return; }
    void loadOrders();
    const channel = supabase.channel('admin-live-dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'order_requests' }, () => { void loadOrders(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_events' }, () => { void load(); })
      .subscribe();
    return () => { void supabase?.removeChannel(channel); };
  }, [owner, loadOrders, load]);

  useEffect(() => {
    if (owner) void load();
    else setRows(null);
  }, [owner, load]);

  useEffect(() => {
    if (sessionEmail && !owner) {
      setError("Cette adresse e-mail n'est pas autorisée à accéder à l'administration.");
      void supabase?.auth.signOut();
    }
  }, [sessionEmail, owner]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!supabase || authLoading) return;
    if (email.trim().toLowerCase() !== OWNER_EMAIL) {
      setError("Accès refusé : seule l'adresse administrateur autorisée peut se connecter.");
      return;
    }
    if (!password) {
      setError('Saisis ton mot de passe.');
      return;
    }
    setAuthLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: OWNER_EMAIL,
      password,
    });
    setAuthLoading(false);
    if (signInError || data.user?.email?.toLowerCase() !== OWNER_EMAIL) {
      await supabase.auth.signOut();
      setError('Connexion refusée. Vérifie ton adresse e-mail et ton mot de passe.');
      return;
    }
    setSessionEmail(OWNER_EMAIL);
    setPassword('');
  };

  const requestPasswordReset = async () => {
    setError('');
    setSuccess('');
    if (!supabase || authLoading) return;
    if (email.trim().toLowerCase() !== OWNER_EMAIL) {
      setError("La récupération est réservée à l'adresse administrateur.");
      return;
    }
    setAuthLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(OWNER_EMAIL, {
      redirectTo: SITE_URL + '/#admin',
    });
    setAuthLoading(false);
    if (resetError) {
      setError("Impossible d'envoyer le lien de récupération. Réessaie plus tard.");
      return;
    }
    setResetRequested(true);
    setSuccess('Un lien de réinitialisation a été envoyé à ton adresse e-mail. Consulte aussi les courriers indésirables.');
  };

  const updatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!supabase || authLoading) return;
    if (newPassword.length < 8) {
      setError('Choisis un mot de passe contenant au moins 8 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setAuthLoading(true);
    const { data, error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    setAuthLoading(false);
    if (updateError || data.user?.email?.toLowerCase() !== OWNER_EMAIL) {
      setError("La mise à jour du mot de passe a échoué. Demande un nouveau lien de récupération.");
      return;
    }
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setRecoveryMode(false);
    window.history.replaceState(null, '', window.location.pathname + '#admin');
    setSessionEmail(OWNER_EMAIL);
    setSuccess('Mot de passe mis à jour. Tu peux maintenant accéder à ton tableau de bord.');
  };

  const signOut = async () => { await supabase?.auth.signOut(); setRows(null); setEmail(''); setPassword(''); setTab('accueil'); };

  const paidDeliveredRevenue = useMemo(() => orders.filter((o) => o.status === 'delivered' && o.payment_status === 'paid').reduce((sum, o) => sum + o.subtotal_xaf, 0), [orders]);
  const historyYears = useMemo(() => [...new Set(historyRows.filter((row) => row.year > 0).map((row) => row.year))].sort((a, b) => b - a), [historyRows]);
  const historyTotals = useMemo(() => {
    const selected = historyYear === 'all' ? historyRows.filter((row) => row.year === 0) : historyRows.filter((row) => row.year === Number(historyYear));
    const get = (kind: HistoryRow['kind']) => selected.find((row) => row.kind === kind)?.total ?? 0;
    return { visits: get('visit'), installs: get('install'), orders: get('order') };
  }, [historyRows, historyYear]);

  const values = useMemo(() => {
    const get = (kind: StatRow['kind']) => rows?.find((row) => row.kind === kind)?.[period] ?? 0;
    return { visits: get('visit'), installs: get('install'), orders: get('order') };
  }, [rows, period]);

  return <main className="min-h-screen bg-ink-950 px-4 pb-28 pt-6 text-white sm:px-6 sm:pt-10">
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <a href="/" className="text-sm text-white/55 transition hover:text-white">← Retour à YA BISO DAMAGE</a>
        {owner && !recoveryMode && <button onClick={signOut} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Déconnexion</button>}
      </header>

      <section className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[.24em] text-emerald-300">Espace privé · Administration</p>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Tableau de bord <span className="text-gradient-brand">YA BISO</span></h1>
        <p className="text-sm text-white/50">Suivi réel de l'activité du site et des commandes envoyées.</p>
      </section>

      {!supabase && <div role="alert" className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">Configuration Supabase manquante. Le service de connexion n'est pas disponible.</div>}
      {error && <div role="alert" className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-sm text-amber-200">{error}</div>}
      {success && <div role="status" className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-sm text-emerald-200">{success}</div>}

      {!authReady ? <div className="glass rounded-2xl p-6 text-sm text-white/60">Vérification de la session…</div> :
        recoveryMode ? <section className="glass max-w-md rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300"><Lock className="h-6 w-6" /></div>
          <h2 className="font-display text-xl font-bold">Créer un nouveau mot de passe</h2>
          <p className="mt-2 text-sm leading-6 text-white/50">Choisis un mot de passe pour ton espace administrateur.</p>
          <form onSubmit={(event) => void updatePassword(event)} className="mt-5 space-y-3">
            <input className={field} type="password" autoComplete="new-password" minLength={8} placeholder="Nouveau mot de passe" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
            <input className={field} type="password" autoComplete="new-password" minLength={8} placeholder="Confirmer le mot de passe" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            <button className={button + ' w-full'} type="submit" disabled={!supabase || authLoading}>{authLoading ? 'Enregistrement…' : 'Enregistrer le nouveau mot de passe'}</button>
          </form>
        </section> :
        !owner ? <section className="glass max-w-md rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300"><ShieldCheck className="h-6 w-6" /></div>
          <h2 className="font-display text-xl font-bold">Connexion administrateur</h2>
          <p className="mt-2 text-sm leading-6 text-white/50">Saisis ton adresse e-mail et le mot de passe de ton espace administrateur.</p>
          <form onSubmit={(event) => void signIn(event)} className="mt-5 space-y-3">
            <label className="block space-y-2 text-xs font-semibold text-white/60">
              Adresse e-mail
              <span className="relative block"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input className={field + ' pl-10'} type="email" autoComplete="off" placeholder="Ton adresse e-mail" value={email} onChange={(event) => setEmail(event.target.value)} required /></span>
            </label>
            <label className="block space-y-2 text-xs font-semibold text-white/60">
              Mot de passe
              <span className="relative block"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input className={field + ' pl-10'} type="password" autoComplete="current-password" placeholder="Ton mot de passe" value={password} onChange={(event) => setPassword(event.target.value)} required /></span>
            </label>
            <button className={button + ' w-full'} type="submit" disabled={!supabase || authLoading}>{authLoading ? 'Connexion…' : 'Se connecter'}</button>
          </form>
          <button type="button" onClick={() => void requestPasswordReset()} disabled={!supabase || authLoading || resetRequested} className="mt-4 w-full text-center text-sm font-semibold text-emerald-300 hover:text-emerald-200 disabled:opacity-50">{resetRequested ? 'Lien de récupération envoyé' : 'Mot de passe oublié ?'}</button>
        </section> :
        <>
          {tab === 'accueil' && <>
            <article className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 text-emerald-300"><TrendingUp className="h-5 w-5" /><h2 className="font-bold text-white">Chiffre d'affaires</h2></div>
              <p className="mt-4 font-display text-2xl font-extrabold">{money(paidDeliveredRevenue)}</p>
              <p className="mt-2 text-sm leading-6 text-white/50">Somme des commandes marquées livrées et payées manuellement. Les clics WhatsApp ne sont jamais comptés comme ventes encaissées.</p>
            </article>
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {PERIODS.map((item) => <button key={item.id} onClick={() => setPeriod(item.id)} className={period === item.id ? 'rounded-full bg-white px-4 py-2 text-xs font-bold text-ink-950' : 'rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-white/60 hover:bg-white/5'}>{item.label}</button>)}
            </div>
            <button onClick={() => void load()} disabled={loading} className={button}><RefreshCw className={'h-4 w-4 ' + (loading ? 'animate-spin' : '')} /> Actualiser</button>
          </section>

          {loading && !rows ? <div className="glass rounded-2xl p-6 text-sm text-white/55">Chargement des statistiques…</div> :
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Metric title="Visiteurs uniques" value={values.visits} hint="Un visiteur compté une fois par jour" icon={Eye} />
              <Metric title="Installations PWA" value={values.installs} hint="Première installation par appareil" icon={Download} />
              <Metric title="Commandes envoyées" value={values.orders} hint="Clics de commande WhatsApp enregistrés" icon={ShoppingBag} onClick={() => openTab('commandes')} />
            </section>}

          <section className="glass rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="font-display text-xl font-bold">Historique complet</h2><p className="mt-1 text-sm text-white/45">Statistiques conservées, année par année, sans limite de 20 ans.</p></div>
              <select aria-label="Année des statistiques historiques" value={historyYear} onChange={(event) => setHistoryYear(event.target.value)} className="rounded-xl border border-white/10 bg-ink-950 px-3 py-2 text-sm text-white">
                <option value="all">Toutes les années</option>
                {historyYears.map((year) => <option key={year} value={String(year)}>{year}</option>)}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric title="Visiteurs" value={historyTotals.visits} hint={historyYear === 'all' ? 'Total historique' : 'Sur cette année'} icon={Eye} />
              <Metric title="Installations PWA" value={historyTotals.installs} hint={historyYear === 'all' ? 'Total historique' : 'Sur cette année'} icon={Download} />
              <Metric title="Commandes enregistrées" value={historyTotals.orders} hint={historyYear === 'all' ? 'Total historique' : 'Sur cette année'} icon={ShoppingBag} />
            </div>
            {historyRows.length === 0 && <p className="text-xs text-amber-300">Aucune donnée historique n’est disponible pour le moment.</p>}
          </section>

          <section className="grid gap-3 lg:grid-cols-2">
            <article className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 text-emerald-300"><Activity className="h-5 w-5" /><h2 className="font-bold text-white">État des données</h2></div>
              <p className="mt-4 text-sm font-semibold">{rows ? 'Connexion Supabase active' : 'En attente de données'}</p>
              <p className="mt-2 text-sm leading-6 text-white/50">Les statistiques commencent à compter après activation du suivi. Les périodes sont calculées selon le fuseau Africa/Brazzaville.</p>
              {updatedAt && <p className="mt-3 text-xs text-white/35">Dernière actualisation : {updatedAt.toLocaleTimeString('fr-FR')}</p>}
            </article>
          </section>
          </>}

          {tab === 'commandes' && <section className="glass rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="font-display text-xl font-bold">Commandes WhatsApp</h2><p className="mt-1 text-sm text-white/45">Demandes enregistrées avant ouverture de WhatsApp · actualisation en direct</p></div>
              <button onClick={() => void loadOrders()} disabled={ordersLoading} className={button}><RefreshCw className="h-4 w-4"/> Actualiser</button>
            </div>
            {ordersError && <p role="alert" className="text-sm text-amber-300">{ordersError}</p>}
            {ordersLoading && orders.length === 0 ? <p className="text-sm text-white/50">Chargement…</p> : orders.length === 0 ? <p className="rounded-xl border border-white/10 p-4 text-sm text-white/50">Aucune demande enregistrée pour le moment.</p> :
              <div className="space-y-3">{orders.map((order) => <article key={order.id} className="rounded-xl border border-white/10 bg-black/15 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-bold">{order.customer_name} <span className="text-xs font-normal text-white/40">· {order.id.slice(0,8).toUpperCase()}</span></p><p className="text-xs text-white/45">{new Date(order.created_at).toLocaleString('fr-FR')} · {order.neighborhood} · {order.customer_phone ?? ''}</p></div><p className="font-bold text-brand-gold">{money(order.subtotal_xaf)}</p></div>
                <div className="text-sm text-white/65">{(order.items ?? []).map((item) => item.name + ' × ' + item.quantity).join(' · ')}</div>
                {order.customer_note && <p className="rounded-lg bg-brand-gold/10 px-3 py-2 text-sm text-brand-gold">📝 {order.customer_note}</p>}
                <div className="flex flex-wrap items-center gap-2">
                  <select aria-label="Statut de la commande" value={order.status} onChange={(event) => void updateOrder(order.id, { status: event.target.value as OrderRow['status'] })} className="rounded-lg border border-white/10 bg-ink-950 px-3 py-2 text-xs text-white">{ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
                  <button onClick={() => void updateOrder(order.id, { payment_status: order.payment_status === 'paid' ? 'unpaid' : 'paid' })} className={order.payment_status === 'paid' ? 'rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300' : 'rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white/65'}>{order.payment_status === 'paid' ? 'Paiement reçu' : 'Marquer comme payé'}</button>
                </div>
              </article>)}</div>}
          </section>}

          <AdminReferrals active={tab === 'parrains'} />

          <AdminCatalog view={tab} />

          <nav aria-label="Catégories du tableau de bord" className="fixed inset-x-0 bottom-0 z-50 border-t border-white/15 bg-ink-950" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
            <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-2">
              {TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => openTab(id)} className={'flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold ' + (tab === id ? 'bg-gradient-to-r from-emerald-700 to-orange-600 text-white' : 'text-white/65')}><Icon className="h-5 w-5" />{label}</button>)}
            </div>
          </nav>
        </>
      }
      <footer className="border-t border-white/10 pt-4 text-xs text-white/30">YA BISO DAMAGE · Administration confidentielle</footer>
    </div>
  </main>;
}
