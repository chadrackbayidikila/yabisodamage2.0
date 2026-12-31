import { useEffect, useState } from 'react';
import { X, Plus, Search as SearchIcon, Clock } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { PRODUCTS, formatFCFA, prepDelay } from '@/data/products';

// Ignore majuscules et accents : « gateau » trouve « Gâteaux ».
const clean = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Search({ unavailable, onClose }: { unavailable: { has: (id: number) => boolean }; onClose: () => void }) {
  const { add, lastAdded } = useCart();
  const [query, setQuery] = useState('');
  const words = clean(query).split(/\s+/).filter(Boolean);
  const results = words.length
    ? PRODUCTS.filter((p) => {
        const text = clean(`${p.name} ${p.description} ${p.partner ?? ''} ${p.category}`);
        return words.every((w) => text.includes(w));
      })
    : [];

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="Recherche" className="fixed inset-0 z-[46] overflow-y-auto bg-ink-950 px-4 py-5 text-white" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.25rem)' }}>
      <div className="mx-auto max-w-md space-y-3 pb-10">
        <h2 className="font-display text-2xl font-extrabold">Que voulez-vous <span className="text-gradient-brand">manger</span> ?</h2>
        <div className="flex items-center gap-2">
          <input autoFocus type="search" aria-label="Rechercher" placeholder="Un plat, une boisson, un restaurant…" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 rounded-xl border-2 border-brand-gold/60 bg-brand-gold/10 px-4 py-3 text-base caret-brand-gold outline-none focus:border-brand-gold" />
          <button type="button" onClick={onClose} aria-label="Fermer" className="rounded-xl bg-gradient-to-br from-brand-green to-brand-orange p-3"><X className="h-5 w-5" /></button>
        </div>
        {!words.length && <>
          <p className="flex items-center gap-2 text-sm text-white/60"><SearchIcon className="h-4 w-4 text-brand-gold" />Tapez un nom ou touchez une idée :</p>
          <div className="flex flex-wrap gap-2">
            {['Pizza', 'Plats', 'Yaourt', 'Boissons', 'Gâteaux', 'Candy', 'Jolvie'].map((idea) => (
              <button key={idea} type="button" onClick={() => setQuery(idea)} className="rounded-full border border-brand-gold/40 bg-gradient-to-r from-brand-green/20 to-brand-orange/20 px-4 py-2 text-sm font-semibold text-brand-gold">{idea}</button>
            ))}
          </div>
        </>}
        {words.length > 0 && !results.length && <p className="text-sm text-white/60">Aucun résultat.</p>}
        {results.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-2xl glass border border-brand-gold/20 p-3">
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-snug">{p.name}</p>
              <p className="text-sm font-bold text-brand-gold">{formatFCFA(p.price)}</p>
              {p.partner && <p className="text-xs text-white/50">{p.partner}</p>}
              <p className="mt-1 flex items-center gap-1 text-xs text-white/60"><Clock className="h-3 w-3" />{prepDelay(p)}</p>
            </div>
            <button type="button" onClick={() => add(p)} disabled={unavailable.has(p.id)} className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-brand-green to-brand-orange px-3 py-2 text-xs font-bold disabled:opacity-40">
              <Plus className="h-4 w-4" />{unavailable.has(p.id) ? 'Indisponible' : lastAdded === p.id ? 'Ajouté' : 'Ajouter'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
