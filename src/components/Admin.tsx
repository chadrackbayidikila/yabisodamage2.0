import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Download, Eye, LogOut, RefreshCw, ShieldCheck, ShoppingBag, TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/stats';

type StatRow = { kind: 'order' | 'visit' | 'install'; jour: number; semaine: number; mois: number; annee: number };
type Period = 'jour' | 'semaine' | 'mois' | 'annee';

const OWNER_EMAIL = 'chadrackbayidikila150@gmail.com';
const PERIODS: { id: Period; label: string }[] = [
  { id: 'jour', label: "Aujourd'hui" },
  { id: 'semaine', label: 'Cette semaine' },
  { id: 'mois', label: 'Ce mois' },
  { id: 'annee', label: 'Cette année' },
];
const button = 'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-orange-600 px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50';

function Metric({ title, value, hint, icon: Icon }: { title: string; value: number | string; hint: string; icon: typeof Eye }) {
  return <article className="glass rounded-2xl p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-white/60">{title}</p>
      <span className="rounded-xl bg-white/5 p-2 text-emerald-300"><Icon className="h-5 w-5" /></span>
    </div>
    <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">{value}</p>
    <p className="mt-1 text-xs text-white/45">{hint}</p>
  </article>;
}

export default function Admin() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState<StatRow[] | null>(null);
  const [period, setPeriod] = useState<Period>('jour');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const owner = sessionEmail?.toLowerCase() === OWNER_EMAIL;
  const load = useCallback(async () => {
    if (!supabase || !owner) return;
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase.rpc('dashboard_stats');
    if (queryError) {
      setRows(null);
      setError("Les statistiques n'ont pas pu être chargées. Vérifie les droits Supabase et la connexion.");
    } else {
      setRows((data ?? []) as StatRow[]);
      setUpdatedAt(new Date());
    }
    setLoading(false);
  }, [owner]);

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSessionEmail(data.session?.user.email ?? null);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? null);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (owner) void load();
    else setRows(null);
  }, [owner, load]);

  useEffect(() => {
    if (sessionEmail && !owner) {
      setError('Ce compte ne dispose pas des droits administrateur.');
      void supabase?.auth.signOut();
    }
  }, [sessionEmail, owner]);

  const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || authLoading) return;
    setAuthLoading(true);
    setError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== OWNER_EMAIL) {
      setError("Accès refusé : cette adresse e-mail n'est pas autorisée.");
      setPassword('');
      setAuthLoading(false);
      return;
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    setPassword('');
    if (signInError) {
      setError("Connexion refusée. Vérifie ton adresse e-mail et ton mot de passe administrateur.");
    }
    setAuthLoading(false);
  };

  const values = useMemo(() => {
    const get = (kind: StatRow['kind']) => rows?.find((row) => row.kind === kind)?.[period] ?? 0;
    return { visits: get('visit'), installs: get('install'), orders: get('order') };
  }, [rows, period]);

  const signOut = async () => { await supabase?.auth.signOut(); setRows(null); };

  return <main className="min-h-screen bg-ink-950 px-4 py-6 text-white sm:px-6 sm:py-10">
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <a href="/" className="text-sm text-white/55 transition hover:text-white">← Retour à YA BISO DAMAGE</a>
        {owner && <button onClick={signOut} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Déconnexion</button>}
      </header>

      <section className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[.24em] text-emerald-300">Espace privé · Administration</p>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Tableau de bord <span className="text-gradient-brand">YA BISO</span></h1>
        <p className="text-sm text-white/50">Suivi réel de l'activité du site et des commandes envoyées.</p>
      </section>

      {!supabase && <div role="alert" className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">Configuration Supabase manquante. Ajoute VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans les variables Cloudflare Pages.</div>}
      {error && <div role="alert" className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-sm text-amber-200">{error}</div>}

      {!authReady ? <div className="glass rounded-2xl p-6 text-sm text-white/60">Vérification de la session…</div> :
        !owner ? <section className="glass max-w-md rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300"><ShieldCheck className="h-6 w-6" /></div>
          <h2 className="font-display text-xl font-bold">Connexion administrateur</h2>
          <p className="mt-2 text-sm leading-6 text-white/50">Connecte-toi avec ton adresse e-mail et ton mot de passe administrateur.</p>
          <form onSubmit={signIn} className="mt-5 space-y-3">
            <label className="block space-y-1.5 text-xs text-white/60">Adresse e-mail
              <input className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-400/60" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="block space-y-1.5 text-xs text-white/60">Mot de passe
              <input className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-400/60" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <button type="submit" className={button + ' w-full'} disabled={!supabase || authLoading}>
              <ShieldCheck className="h-5 w-5" />
              {authLoading ? 'Connexion…' : 'Ouvrir mon espace'}
            </button>
            <p className="text-center text-xs leading-5 text-white/40">Seule l'adresse {OWNER_EMAIL} est autorisée. Toute autre adresse est refusée.</p>
          </form>
        </section> :
        <>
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
              <Metric title="Commandes envoyées" value={values.orders} hint="Clics de commande WhatsApp enregistrés" icon={ShoppingBag} />
            </section>}

          <section className="grid gap-3 lg:grid-cols-2">
            <article className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 text-emerald-300"><TrendingUp className="h-5 w-5" /><h2 className="font-bold text-white">Chiffre d'affaires</h2></div>
              <p className="mt-4 font-display text-2xl font-extrabold">Non disponible</p>
              <p className="mt-2 text-sm leading-6 text-white/50">Les commandes actuelles sont envoyées sur WhatsApp et aucun montant payé n'est encore enregistré dans une table de commandes/paiements. Le tableau ne présente donc pas de faux chiffre d'affaires.</p>
            </article>
            <article className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 text-emerald-300"><Activity className="h-5 w-5" /><h2 className="font-bold text-white">État des données</h2></div>
              <p className="mt-4 text-sm font-semibold">{rows ? 'Connexion Supabase active' : 'En attente de données'}</p>
              <p className="mt-2 text-sm leading-6 text-white/50">Les statistiques commencent à compter après activation du suivi. Les périodes sont calculées selon le fuseau Africa/Brazzaville.</p>
              {updatedAt && <p className="mt-3 text-xs text-white/35">Dernière actualisation : {updatedAt.toLocaleTimeString('fr-FR')}</p>}
            </article>
          </section>
        </>
      }
      <footer className="border-t border-white/10 pt-4 text-xs text-white/30">YA BISO DAMAGE · Administration confidentielle</footer>
    </div>
  </main>;
}
