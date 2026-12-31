import { useEffect, useState } from 'react';
import { supabase } from '@/lib/stats';
import { fetchUnavailable } from '@/lib/availability';
import { PRODUCTS } from '@/data/products';

type Items = { product_id?: number; name: string; quantity: number }[];

export default function AdminCatalog({ view }: { view: string }) {
  const [best, setBest] = useState<[string, number][] | null>(null);
  const active = view === 'plats' || view === 'produits';
  const [off, setOff] = useState<Set<number> | null>(null);
  const [saving, setSaving] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    setError('');
    void fetchUnavailable().then((ids) => {
      if (ids) setOff(ids);
      else setError('Impossible de charger les disponibilités.');
    });
    void supabase.from('order_requests').select('items').neq('status', 'cancelled')
      .order('created_at', { ascending: false }).limit(1000)
      .then(({ data, error: queryError }) => {
        if (queryError) { setError('Impossible de charger les meilleurs plats.'); return; }
        const totals = new Map<string, number>();
        for (const order of data ?? []) {
          for (const item of (order.items ?? []) as Items) totals.set(item.name, (totals.get(item.name) ?? 0) + item.quantity);
        }
        setBest([...totals].sort((a, b) => b[1] - a[1]).slice(0, 5));
      });
  // Chargé dès l’ouverture du tableau de bord, puis actualisé quand on affiche la rubrique.
  }, [active]);

  const toggle = async (id: number) => {
    if (!supabase || !off) return;
    const available = off.has(id);
    setSaving(id);
    setError('');
    const { error: saveError } = await supabase.from('product_availability')
      .upsert({ product_id: id, available, updated_at: new Date().toISOString() });
    setSaving(null);
    if (saveError) { setError("La modification n'a pas été enregistrée."); return; }
    const next = new Set(off);
    if (available) next.delete(id);
    else next.add(id);
    setOff(next);
  };

  return <section hidden={!active} className="space-y-3">
    {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
    {view === 'plats' && <article className="glass rounded-2xl p-5">
      <h2 className="font-display text-xl font-bold">Meilleurs plats</h2>
      <p className="mt-1 text-sm text-white/45">Les 5 produits les plus commandés, hors commandes annulées.</p>
      <ol className="mt-4 space-y-2 text-sm">
        {best?.map(([name, quantity], index) => <li key={name} className="flex justify-between gap-3"><span>{index + 1}. {name}</span><span className="shrink-0 font-bold text-brand-gold">× {quantity}</span></li>)}
        {best === null && <li className="text-white/50">Chargement…</li>}
        {best?.length === 0 && <li className="text-white/50">Aucune commande pour le moment.</li>}
      </ol>
    </article>}
    {view === 'produits' && <article className="glass rounded-2xl p-5">
      <h2 className="font-display text-xl font-bold">Disponibilité des produits</h2>
      <p className="mt-1 text-sm text-white/45">Touche le bouton pour changer l’état.</p>
      <ul className="mt-4 space-y-2 text-sm">
        {PRODUCTS.map((product) => <li key={product.id} className="flex items-center justify-between gap-3">
          <span>{product.name}</span>
          <button type="button" disabled={!off || saving !== null} onClick={() => void toggle(product.id)} className={'shrink-0 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-50 ' + (off?.has(product.id) ? 'bg-red-500/15 text-red-300' : 'bg-emerald-500/15 text-emerald-300')}>{off?.has(product.id) ? 'Indisponible' : 'Disponible'}</button>
        </li>)}
      </ul>
    </article>}
  </section>;
}
