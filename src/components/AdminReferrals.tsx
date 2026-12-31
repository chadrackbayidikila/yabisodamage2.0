import { useEffect, useState } from 'react';
import { supabase } from '@/lib/stats';
import { formatFCFA } from '@/data/products';
import type { ReferralStats } from '@/lib/account';

type Row = { id: string; name: string; phone: string; neighborhood: string; city: string; country: string; code: string; stats: ReferralStats };
type Withdrawal = { id: string; user_id: string; amount: number; fee: number; status: string };

export default function AdminReferrals({ active }: { active: boolean }) {
  const [accounts, setAccounts] = useState<Row[]>([]);
  const [requests, setRequests] = useState<Withdrawal[]>([]);
  const [error, setError] = useState('');
  const [asking, setAsking] = useState('');
  const [busy, setBusy] = useState(false);
  const [temp, setTemp] = useState<{ id: string; password: string } | null>(null);

  const [editing, setEditing] = useState('');
  const [phone, setPhone] = useState('');

  const changePhone = async (id: string) => {
    if (phone.replace(/\D/g, '').length < 8) { setError('Numéro invalide.'); return; }
    setBusy(true); setError(''); setTemp(null);
    const { data, error: changeError } = await supabase!.functions.invoke('change-phone', { body: { user_id: id, phone } });
    setBusy(false);
    if (changeError || !data?.ok) { setError(data?.error ?? 'Changement impossible. Reconnectez-vous puis réessayez.'); return; }
    setEditing(''); setPhone('');
    await load();
  };

  const reset = async (id: string) => {
    setBusy(true); setError(''); setTemp(null);
    const { data, error: resetError } = await supabase!.functions.invoke('reset-password', { body: { user_id: id } });
    setBusy(false); setAsking('');
    if (resetError || !data?.password) setError('Réinitialisation impossible. Reconnectez-vous puis réessayez.');
    else setTemp({ id, password: data.password });
  };

  const whatsapp = (a: Row, password: string) => {
    const digits = a.phone.replace(/\D/g, '').replace(/^00/, '');
    const number = digits.length === 9 && digits.startsWith('0') ? `242${digits}` : digits;
    const text = `YA BISO DAMAGE : votre mot de passe temporaire est ${password}. Connectez-vous puis changez-le dans votre compte.`;
    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  };

  const load = async () => {
    const [a, w] = await Promise.all([
      supabase!.rpc('admin_accounts'),
      supabase!.from('withdrawals').select('id,user_id,amount,fee,status').eq('status', 'pending').order('created_at'),
    ]);
    if (a.error || w.error) { setError('Impossible de charger les parrains.'); return; }
    setAccounts(a.data as Row[]); setRequests(w.data as Withdrawal[]);
  };
  useEffect(() => { void load(); }, [active]);

  const decide = async (id: string, status: 'paid' | 'rejected') => {
    const { error: saveError } = await supabase!.from('withdrawals').update({ status }).eq('id', id);
    if (saveError) setError('Modification non enregistrée.');
    else await load();
  };

  return <section hidden={!active} className="space-y-3">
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
        {temp?.id === a.id ? <div className="mt-2 space-y-2 rounded-xl border border-brand-gold/40 p-3">
          <p>Mot de passe temporaire : <b className="select-all text-brand-gold">{temp.password}</b></p>
          <a href={whatsapp(a, temp.password)} target="_blank" rel="noreferrer" className="inline-block rounded-lg bg-emerald-500/15 px-3 py-2 font-bold text-emerald-300">Envoyer au {a.phone}</a>
        </div> : asking === a.id ? <div className="mt-2 space-y-2 rounded-xl border border-red-400/40 p-3">
          <p>Avez-vous vérifié que la demande vient bien du {a.phone} ? L’ancien mot de passe ne marchera plus.</p>
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => void reset(a.id)} className="rounded-lg bg-red-500/15 px-3 py-2 font-bold text-red-300 disabled:opacity-50">{busy ? 'Patientez…' : 'Oui, réinitialiser'}</button>
            <button type="button" onClick={() => setAsking('')} className="px-3 py-2 underline text-white/60">Annuler</button>
          </div>
        </div> : <button type="button" onClick={() => setAsking(a.id)} className="mt-2 rounded-lg bg-white/10 px-3 py-2 font-bold">Réinitialiser le mot de passe</button>}
        {editing === a.id ? <div className="mt-2 space-y-2 rounded-xl border border-brand-gold/40 p-3">
          <p>Avez-vous vérifié l’identité du client ? Il se connectera avec le nouveau numéro et le même mot de passe.</p>
          <input type="tel" aria-label="Nouveau numéro" placeholder="Nouveau numéro" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-base" />
          {error && <p role="alert" className="text-amber-300">{error}</p>}
          <div className="flex gap-2">
            <button type="button" disabled={busy || !phone} onClick={() => void changePhone(a.id)} className="rounded-lg bg-emerald-500/15 px-3 py-2 font-bold text-emerald-300 disabled:opacity-50">{busy ? 'Patientez…' : 'Enregistrer'}</button>
            <button type="button" onClick={() => { setEditing(''); setError(''); }} className="px-3 py-2 underline text-white/60">Annuler</button>
          </div>
        </div> : <button type="button" onClick={() => { setEditing(a.id); setPhone(''); setError(''); }} className="ml-2 mt-2 rounded-lg bg-white/10 px-3 py-2 font-bold">Changer le numéro</button>}
      </div>)}
    </article>
  </section>;
}
