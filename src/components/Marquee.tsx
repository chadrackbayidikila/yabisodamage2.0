import { Flame, Truck } from 'lucide-react';

const CONTENT = (
  <>
    <Flame className="w-4 h-4 text-ink-950 shrink-0" />
    <span className="font-bold">PROMO BRAZZAVILLE : LIVRAISON GRATUITE SUR LES COMMANDES DE PLATS SEULS</span>
    <Truck className="w-4 h-4 text-ink-950 shrink-0" />
    <span className="font-semibold">FRAIS CALCULÉS SELON LE QUARTIER</span>
  </>
);

export default function Marquee() {
  return (
    <div className="relative z-30 bg-gradient-to-r from-brand-green via-brand-gold to-brand-orange py-2 overflow-hidden">
      <div className="flex w-max animate-marquee items-center gap-8 pr-8 text-ink-950 text-xs sm:text-sm whitespace-nowrap">
        <span className="flex items-center gap-8">{CONTENT}</span>
        <span className="flex items-center gap-8" aria-hidden="true">{CONTENT}</span>
        <span className="flex items-center gap-8" aria-hidden="true">{CONTENT}</span>
        <span className="flex items-center gap-8" aria-hidden="true">{CONTENT}</span>
      </div>
    </div>
  );
}
