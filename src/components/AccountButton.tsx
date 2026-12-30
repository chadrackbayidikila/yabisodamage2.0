import { useState } from 'react';
import { createPortal } from 'react-dom';
import { User, X, Award } from 'lucide-react';
import { accountClient, loginEmail, type ReferralStats } from '@/lib/account';
import { formatFCFA } from '@/data/products';

type Account = { name: string; code: string; stats: ReferralStats };
const FIELDS = [['name', 'Nom complet'], ['phone', 'Numéro de téléphone'], ['neighborhood', 'Quartier'], ['city', 'Ville'], ['country', 'Pays'], ['password', 'Mot de passe (8 caractères minimum)']] as const;

export default function AccountButton() {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [form, setForm] = useState<Record<string, string>>({ city: 'Brazzaville', country: 'Congo' });
  const [consent, setConsent] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const forgotPassword = async () => {
    if (!accountClient || busy) return;
    const phone = form.phone ?? '';
    if (phone.replace(/\D/g, '').length < 8) { setMessage('Saisissez d’abord votre numéro de téléphone, puis touchez « Mot de passe oublié ».'); return; }
    setBusy(true); setMessage('');
    const { error } = await accountClient.rpc('request_password_help', { p_phone: phone });
    setMessage(error ? 'Demande non envoyée. Réessayez dans un instant.' : 'Un membre de l’équipe YA BISO DAMAGE va vous contacter très bientôt. Merci !');
    setBusy(false);
  };

  const changePassword = async () => {
    if (newPassword.length < 8 || newPassword.length > 72) { setMessage('Le mot de passe doit avoir au moins 8 caractères.'); return; }
    setBusy(true);
    const { error } = await accountClient!.auth.updateUser({ password: newPassword });
    setMessage(error ? 'Changement impossible. Reconnectez-vous puis réessayez.' : 'Mot de passe changé.');
    if (!error) setNewPassword('');
    setBusy(false);
  };
  const [sponsor, setSponsor] = useState('');
  const [sponsorLocked, setSponsorLocked] = useState(false);

  const changeSponsor = (value: string) => {
    const code = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    setSponsor(code);
  };

  const load = async () => {
    const { data } = await accountClient!.rpc('my_account');
    setAccount((data as Account | null) ?? null);
  };
  const show = async () => {
    setOpen(true);
    setMessage('');
    let referral = '';
    try { referral = localStorage.getItem('yb-ref') ?? ''; } catch { /* stockage indisponible */ }
    setSponsor(referral);
    setSponsorLocked(/^YB[A-Z0-9]{6}$/.test(referral));
    if (!accountClient) return;
    const { data: sessionData } = await accountClient.auth.getSession();
    if (sessionData.session && referral) {
      await accountClient.rpc('attach_referral_code', { p_code: referral });
    }
    await load();
  };

  const submit = async () => {
    if (!accountClient || busy) return;
    setBusy(true); setMessage('');
    if (creating && sponsor && !/^YB[A-Z0-9]{6}$/.test(sponsor)) {
      setMessage('ID de parrainage incorrect (exemple : YB1A2B3C). Corrigez-le ou effacez-le.'); setBusy(false); return;
    }
    if (creating) {
      // Mémorisé seulement à l’envoi : une saisie inachevée ne doit pas verrouiller le champ.
      try { localStorage.setItem('yb-ref', sponsor); } catch { /* stockage indisponible */ }
      let referral = '';
      try { referral = localStorage.getItem('yb-ref') ?? ''; } catch { /* stockage indisponible */ }
      const { data, error } = await accountClient.functions.invoke('register-client', { body: { ...form, consent, referral } });
      if (error || data?.error) { setMessage(data?.error ?? 'Inscription impossible. Vérifiez votre connexion.'); setBusy(false); return; }
    }
    const { error } = await accountClient.auth.signInWithPassword({ email: loginEmail(form.phone ?? ''), password: form.password ?? '' });
    if (error) setMessage('Numéro ou mot de passe incorrect.');
    else {
      let referral = '';
      try { referral = localStorage.getItem('yb-ref') ?? ''; } catch { /* stockage indisponible */ }
      if (referral) {
        const { error: referralError } = await accountClient.rpc('attach_referral_code', { p_code: referral });
        if (referralError) setMessage(`Connexion réussie, mais le parrainage n’a pas pu être associé : ${referralError.message}`);
      }
      await load();
      setForm({ city: 'Brazzaville', country: 'Congo' });
    }
    setBusy(false);
  };

  const withdraw = async () => {
    setConfirming(false);
    setBusy(true);
    const { error } = await accountClient!.rpc('request_withdrawal');
    setMessage(error ? error.message : 'Demande de retrait envoyée.');
    await load(); setBusy(false);
  };

  const share = async (code: string) => {
    const text = `Commandez sur YA BISO DAMAGE avec mon lien : https://yabisodamage.pages.dev/?ref=${code}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); setMessage('Message copié.'); }
    } catch { /* partage annulé */ }
  };

  const main = 'w-full rounded-xl bg-gradient-to-r from-brand-green to-brand-orange px-4 py-3 text-sm font-bold text-white disabled:opacity-50';
  const nextTarget = account?.stats.next_grade_target ?? 10;
  const progress = account ? Math.min(100, Math.round((account.stats.personal_orders_month / nextTarget) * 100)) : 0;

  return <>
    <button type="button" onClick={show} aria-label="Mon compte" className="flex items-center rounded-full glass p-2.5 text-brand-gold"><User className="w-5 h-5" /></button>
    {open && createPortal(<div className="fixed inset-0 z-[60] overflow-y-auto bg-ink-950 px-5 py-6 text-white">
      <div className="mx-auto max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold">Compte partenaire</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="rounded-xl glass p-2"><X className="w-5 h-5" /></button>
        </div>
        {account ? <>
          <p className="text-white/60">Bonjour {account.name}</p>
          <div className="glass rounded-2xl p-5">
            <p className="text-xs text-white/50">Votre ID de parrainage</p>
            <p className="my-2 text-3xl font-extrabold text-brand-gold">{account.code}</p>
            <button type="button" className={main} onClick={() => void share(account.code)}>Partager mon lien</button>
          </div>
          <div className="glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-brand-gold"><Award className="h-5 w-5" /><p className="text-sm font-bold">Mon grade du mois</p></div>
            <p className="text-2xl font-extrabold">{account.stats.grade}</p>
            <p className="text-sm text-white/60">{account.stats.personal_orders_month} commande(s) personnelle(s) validée(s) ce mois-ci</p>
            <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-brand-green to-brand-orange" style={{ width: `${progress}%` }} /></div>
            <p className="text-xs text-white/50">{account.stats.grade === 'Ambassadeur' ? 'Grade maximum atteint ! Continuez à faire connaître YA BISO DAMAGE.' : `${Math.max(0, nextTarget - account.stats.personal_orders_month)} commande(s) validée(s) pour atteindre le prochain grade.`}</p>
            <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-bold text-white/50">{['Silver 10', 'Platinum 30', 'Diamant 75', 'Ambassadeur 150'].map((label) => <span key={label} className="rounded-lg bg-white/5 px-1 py-2">{label}</span>)}</div>
            <p className="text-[11px] leading-5 text-white/40">Seules les commandes payées et livrées comptent. Les commandes annulées, remboursées ou non payées sont exclues. Les ventes des filleuls ne comptent pas dans votre grade.</p>
          </div>
          <div className="glass rounded-2xl p-5 space-y-2 text-sm">
            <p className="text-white/50">Solde disponible</p>
            <p className="text-3xl font-extrabold">{formatFCFA(account.stats.balance)}</p>
            <p>Total gagné : {formatFCFA(account.stats.earned)}</p>
            <p>Ventes éligibles directes : {account.stats.dishes}</p>
            <p>Filleuls directs : {account.stats.referred}</p>
            <div className="border-t border-white/10 pt-3">
              <p className="mb-2 text-xs font-bold text-white/60">Commissions par génération</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[1, 2, 3, 4, 5].map((generation) => <div key={generation} className="flex justify-between rounded-lg bg-white/5 px-3 py-2"><span>G{generation}</span><strong>{formatFCFA(account.stats.commissions_by_generation?.[String(generation)] ?? 0)}</strong></div>)}
              </div>
            </div>
            <p>Retrait en attente : {formatFCFA(account.stats.pending)} · Déjà payé : {formatFCFA(account.stats.paid)}</p>
            <button type="button" className={main} disabled={busy || account.stats.balance < 2000 || account.stats.pending > 0} onClick={() => setConfirming(true)}>Demander un retrait (dès 2 000 FCFA)</button>
            <p className="text-xs text-white/50">Frais de service YA BISO : 10 % retenus sur chaque retrait.</p>
            {confirming && <div className="space-y-2 rounded-xl border border-brand-gold/40 p-3">
              <p>Demande : {formatFCFA(account.stats.balance)}</p>
              <p>Frais de service (10 %) : {formatFCFA(Math.round(account.stats.balance * 0.1))}</p>
              <p className="font-bold text-brand-gold">Vous recevrez : {formatFCFA(account.stats.balance - Math.round(account.stats.balance * 0.1))}</p>
              <button type="button" className={main} disabled={busy} onClick={() => void withdraw()}>Confirmer le retrait</button>
              <button type="button" className="w-full text-sm underline text-white/60" onClick={() => setConfirming(false)}>Annuler</button>
            </div>}
          </div>
          <p className="text-xs text-white/50">Les commissions sont calculées sur les produits éligibles et jusqu’à cinq générations. Elles sont créditées uniquement après paiement et livraison de la commande. Des frais de service de 10 % sont retenus sur chaque retrait.</p>
          <div className="glass space-y-2 rounded-2xl p-5">
            <p className="text-sm font-bold">Changer mon mot de passe</p>
            <input type="password" aria-label="Nouveau mot de passe" placeholder="Nouveau mot de passe (8 caractères minimum)" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base" />
            <button type="button" className={main} disabled={busy || !newPassword} onClick={() => void changePassword()}>Enregistrer</button>
          </div>
          <button type="button" className="text-sm underline text-white/60" onClick={() => void accountClient!.auth.signOut().then(() => setAccount(null))}>Se déconnecter</button>
        </> : <>
          <p className="text-sm text-white/60">Gagnez des commissions en faisant découvrir YA BISO DAMAGE à vos proches.</p>
          {FIELDS.filter(([id]) => creating || id === 'phone' || id === 'password').map(([id, label]) =>
            <input key={id} aria-label={label} placeholder={label} type={id === 'password' ? 'password' : id === 'phone' ? 'tel' : 'text'} value={form[id] ?? ''} onChange={(e) => setForm({ ...form, [id]: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base" />)}
          {creating && <input aria-label="ID de parrainage" placeholder="ID de parrainage (facultatif)" readOnly={sponsorLocked} autoCapitalize="characters" value={sponsor} onChange={(e) => changeSponsor(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base" />}
          {creating && sponsorLocked && <p className="text-xs text-white/50">ID de parrainage rempli automatiquement par votre lien.</p>}
          {creating && <label className="flex gap-2 text-xs text-white/60"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />J’accepte que YA BISO DAMAGE enregistre ces informations pour gérer mon compte et mes paiements, et j’accepte des frais de service de 10 % sur chaque retrait.</label>}
          <button type="button" className={main} disabled={busy} onClick={() => void submit()}>{busy ? 'Patientez…' : creating ? 'Créer mon compte' : 'Me connecter'}</button>
          {!creating && <button type="button" disabled={busy} onClick={() => void forgotPassword()} className="w-full text-center text-sm underline text-brand-gold disabled:opacity-50">Mot de passe oublié ?</button>}
          <button type="button" className="w-full text-sm underline text-white/70" onClick={() => { setCreating(!creating); setMessage(''); }}>{creating ? 'J’ai déjà un compte' : 'Créer un compte'}</button>
        </>}
        {message && <p role="status" className="text-sm text-amber-300">{message}</p>}
      </div>
    </div>, document.body)}
  </>;
}
