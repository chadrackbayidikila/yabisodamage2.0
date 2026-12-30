import { useEffect, useState } from 'react';
import { supabase } from '@/lib/stats';
import { formatFCFA } from '@/data/products';
import type { ReferralStats } from '@/lib/account';

type Row = { id: string; name: string; phone: string; neighborhood: string; city: string; country: string; code: string; stats: ReferralStats };
type Withdrawal = { id: string; user_id: string; amount: number; fee: number; status: string };

export default function AdminReferrals() {
  const [accounts, setAccounts] = useState<Row[]>([]);
  const [requests, setRequests] = useState<Withdrawal[]>([]);
  const [error, setError] = useState('');

  const load = async () => {
    const [a, w] = await Promise.all([
      supabase!.rpc('admin_accounts'),
      supabase!.from('withdrawals').select('id,user_id,amount,fee,status').eq('status', 'pending').order('created_at'),
    ]);
    if (a.error || w.error) { setError('Impossible de charger les parrains.'); return; }
    setAccounts(a.data as Row[]); setRequests(w.data as Withdrawal[]);
  };
  useEffect(() => { void load(); }, []);

  const decide = async (id: string, status: 'paid' | 'rejected') => {
    const { error: saveError } = await supabase!.from('withdrawals').update({ status }).eq('id', id);
    if (saveError) setError('Modification non enregistrée.');
    else await load();
  };

  return <section className="space-y-3">
    {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
    <article className="glass rounded-2xl p-5 space-y-3 text-sm">
      <h2 className="font-display text-xl font-bold">Retraits à payer ({requests.length})</h2>
      {requests.map((r) => { const who = accounts.find((a) => a.id === r.user_id); return <div key={r.id} className="space-y-2 border-t border-white/10 pt-3">
        <p>{who?.name} · {who?.phone} · <b>À envoyer : {formatFCFA(r.amount - r.fee)}</b> <span className="text-white/50">(demande {formatFCFA(r.amount)}, frais {formatFCFA(r.fee)})</span></p>
        <div className="flex gap-2">
          <button type="button" onClick={() => void decide(r.id, 'paid')} className="rounded-lg bg-emerald-500/15 px-3 py-2 font-bold text-emerald-300">Marquer payé</button>
          <button type="button" onClick={() => void decide(r.id, 'rejected')} className="rounded-lg bg-red-500/15 px-3 py-2 font-bold text-red-300">Refuser</button>
        </div>
      </div>; })}
    </article>
    <article className="glass rounded-2xl p-5 space-y-3 text-sm">
      <h2 className="font-display text-xl font-bold">Comptes créés ({accounts.length})</h2>
      {accounts.map((a) => <div key={a.id} className="border-t border-white/10 pt-3">
        <p className="font-bold">{a.name} · <span className="text-brand-gold">{a.code}</span></p>
        <p className="text-white/60">{a.phone} · {a.neighborhood}, {a.city}, {a.country}</p>
        <p>Filleuls : {a.stats.referred} · Gagné : {formatFCFA(a.stats.earned)} · Solde : {formatFCFA(a.stats.balance)}</p>
      </div>)}
    </article>
  </section>;
}
