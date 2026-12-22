import { useState } from 'react';
import { ArrowLeft, BarChart3, ClipboardList, LockKeyhole, Search } from 'lucide-react';

type OrderStatus = Exclude<Status, 'all'>;

type Section = 'overview' | 'orders';
type Status = 'all' | 'new' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled';

const statuses: { id: Status; label: string }[] = [
  { id: 'all', label: 'Tous les statuts' },
  { id: 'new', label: 'Nouvelles' },
  { id: 'confirmed', label: 'Confirmées' },
  { id: 'preparing', label: 'En préparation' },
  { id: 'delivered', label: 'Livrées' },
  { id: 'cancelled', label: 'Annulées' },
];

type DemoOrder = { id: string; customer: string; items: string; total: number; status: OrderStatus };

const initialOrders: DemoOrder[] = [
  { id: 'DEMO-001', customer: 'Client fictif A', items: 'Spaghettis viande × 1', total: 2599, status: 'new' },
  { id: 'DEMO-002', customer: 'Client fictif B', items: 'Riz viande × 2', total: 5198, status: 'confirmed' },
  { id: 'DEMO-003', customer: 'Client fictif C', items: 'Couscous viande × 1', total: 3099, status: 'preparing' },
];

export default function AdminDashboard() {
  const [section, setSection] = useState<Section>('overview');
  const [status, setStatus] = useState<Status>('all');
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState<DemoOrder[]>(initialOrders);
  const [selected, setSelected] = useState<string | null>(null);
  const filtered = orders.filter((o) => (status === 'all' || o.status === status) && `${o.id} ${o.customer} ${o.items}`.toLowerCase().includes(search.trim().toLowerCase()));
  const current = orders.find((o) => o.id === selected);

  return (
    <main className="min-h-screen bg-ink-950 text-white px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-brand-gold">YA BISO DAMAGE</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Tableau de bord</h1>
          </div>
          <a href={window.location.pathname} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2">
            <ArrowLeft size={18} /> Retour au site
          </a>
        </header>

        <div role="status" className="flex items-start gap-3 rounded-2xl border border-brand-gold/30 bg-brand-gold/10 p-4">
          <LockKeyhole className="shrink-0 text-brand-gold" size={22} />
          <div>
            <p className="font-bold">Aperçu de l’interface</p>
            <p className="text-sm text-white/75">Aucune donnée réelle n’est accessible ici. La connexion administrateur et la base de données doivent être intégrées avant la mise en service.</p>
          </div>
        </div>

        <nav aria-label="Sections du tableau de bord" className="flex flex-wrap gap-2">
          {([
            ['overview', 'Vue d’ensemble', BarChart3],
            ['orders', 'Commandes', ClipboardList],
          ] as const).map(([id, label, Icon]) => (
            <button key={id} type="button" aria-pressed={section === id} onClick={() => setSection(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 font-semibold ${section === id ? 'bg-brand-orange text-white' : 'border border-white/15 text-white/75'}`}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>

        {section === 'overview' ? (
          <section aria-labelledby="overview-title" className="space-y-4">
            <h2 id="overview-title" className="text-xl font-bold">Vue d’ensemble</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {['Commandes reçues', 'Chiffre d’affaires', 'Bénéfice estimé'].map((label) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-ink-900 p-5">
                  <p className="text-sm text-white/65">{label}</p>
                  <p className="mt-2 text-2xl font-bold">—</p>
                  <p className="mt-1 text-xs text-white/50">Données non connectées</p>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setSection('orders')} className="rounded-xl border border-white/15 px-4 py-3 font-semibold">
              Voir les commandes
            </button>
          </section>
        ) : (
          <section aria-labelledby="orders-title" className="space-y-4">
            <h2 id="orders-title" className="text-xl font-bold">Gestion des commandes</h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex items-center gap-2 rounded-xl border border-white/15 bg-ink-900 px-3">
                <Search size={18} className="text-white/50" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une commande"
                  aria-label="Rechercher une commande" className="w-full bg-transparent py-3 text-white outline-none" />
              </label>
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)} aria-label="Filtrer par statut"
                className="rounded-xl border border-white/15 bg-ink-900 px-3 py-3 text-white">
                {statuses.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <p className="text-sm text-brand-gold">Simulation : données fictives, modifications temporaires et non enregistrées sur un serveur.</p>
            <p className="text-sm text-white/65">{filtered.length} commande(s) affichée(s)</p>
            {filtered.length === 0 ? (
              <p className="rounded-2xl bg-ink-900 p-6">Aucune commande ne correspond aux filtres.</p>
            ) : (
              <div className="space-y-3">
                {filtered.map((o) => (
                  <button key={o.id} type="button" onClick={() => setSelected(o.id)} aria-pressed={selected === o.id}
                    className="block w-full rounded-2xl border border-white/15 bg-ink-900 p-4 text-left">
                    <span className="block font-bold">{o.id} · {o.customer}</span>
                    <span className="block text-sm text-white/70">{o.items}</span>
                    <span className="block text-sm">{o.total.toLocaleString('fr-FR')} FCFA · {statuses.find((s) => s.id === o.status)?.label}</span>
                  </button>
                ))}
              </div>
            )}
            {current && (
              <div className="space-y-3 rounded-2xl border border-brand-gold/30 bg-ink-900 p-4">
                <h3 className="font-bold">Détail : {current.id}</h3>
                <p>{current.customer} — {current.items}</p>
                <p>{current.total.toLocaleString('fr-FR')} FCFA</p>
                <label className="block text-sm">Statut de la simulation
                  <select value={current.status} onChange={(e) => setOrders((prev) => prev.map((o) => o.id === current.id ? { ...o, status: e.target.value as OrderStatus } : o))}
                    className="mt-2 block w-full rounded-xl border border-white/15 bg-ink-950 px-3 py-3 text-white">
                    {statuses.filter((s) => s.id !== 'all').map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </label>
                <button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-white/15 px-4 py-2">Fermer le détail</button>
              </div>
            )}
            <button type="button" onClick={() => { setOrders(initialOrders); setSelected(null); setStatus('all'); setSearch(''); }}
              className="rounded-xl border border-white/15 px-4 py-3">Réinitialiser la simulation</button>
          </section>
        )}
      </div>
    </main>
  );
}
