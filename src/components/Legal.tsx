import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const PAGES = {
  mentions: {
    title: 'Mentions légales',
    sections: [
      ['Éditeur', 'YA BISO DAMAGE, livraison de repas et de boissons à Brazzaville, République du Congo.'],
      ['Contact', 'WhatsApp : +242 06 686 9256. Site : yabisodamage.pages.dev.'],
      ['Hébergement', 'Site hébergé par Cloudflare. Base de données hébergée par Supabase.'],
      ['Vos données', 'Pour traiter votre commande, nous enregistrons votre nom, votre téléphone, votre quartier, votre position GPS si vous la partagez, et le contenu de la commande. Le paiement est traité par SasPay. Vous pouvez demander la correction ou la suppression de vos données sur WhatsApp.'],
    ],
  },
  conditions: {
    title: 'Conditions générales',
    sections: [
      ['Commandes', 'Les commandes sont payées en ligne. Les produits sont proposés selon leur disponibilité.'],
      ['Livraison', 'La livraison est payante. Les frais dépendent du quartier et ne sont pas compris dans le paiement en ligne. Notre objectif à long terme est de pouvoir vous livrer gratuitement.'],
      ['Problème de commande', 'Pour une annulation, une erreur ou un remboursement, contactez-nous sur WhatsApp au +242 06 686 9256.'],
      ['Parrainage', 'Les commissions sont créditées après paiement et livraison de la commande. Retrait à partir de 2 000 FCFA, avec 10 % de frais de service.'],
    ],
  },
  paiement: {
    title: 'Paiement',
    sections: [
      ['Moyens de paiement', 'Le paiement en ligne passe par SasPay : Mobile Money et les autres moyens proposés au moment de la commande.'],
      ['Sécurité', 'Ne communiquez jamais votre code secret Mobile Money, ni à nous ni à personne.'],
      ['Débit sans confirmation', 'Si vous êtes débité sans recevoir de confirmation, ne payez pas une deuxième fois : contactez-nous sur WhatsApp.'],
    ],
  },
};

type Key = keyof typeof PAGES;

export default function Legal() {
  const [open, setOpen] = useState<Key | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', close);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', close); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {(Object.keys(PAGES) as Key[]).map((key) => (
          <button key={key} type="button" onClick={() => setOpen(key)} className="py-1 underline underline-offset-2 hover:text-brand-gold">
            {PAGES[key].title}
          </button>
        ))}
      </div>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal="true" aria-label={PAGES[open].title} onClick={(e) => e.stopPropagation()} className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-ink-900 p-6 pb-10 text-left">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-white">{PAGES[open].title}</h2>
              <button type="button" onClick={() => setOpen(null)} aria-label="Fermer" className="p-2 text-white/70"><X className="h-5 w-5" /></button>
            </div>
            {PAGES[open].sections.map(([title, text]) => (
              <div key={title} className="mt-4">
                <h3 className="text-sm font-semibold text-brand-gold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
