import { motion } from 'framer-motion';
import { MessageCircle, Globe, Instagram, Facebook } from 'lucide-react';

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.95-1.31 1.92-3.55 3.23-5.91 3.49-1.5.17-3.02-.19-4.31-.95-2.27-1.31-3.8-3.82-3.84-6.45-.03-1.59.43-3.17 1.29-4.51 1.44-2.3 4.05-3.83 6.77-3.88.03 1.48-.04 2.96-.04 4.44-1-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.32-.7.34-1.07.14-2.4.08-4.79.09-7.19.01-5.44-.02-10.88.03-16.32z" />
    </svg>
  );
}

const SOCIALS = [
  { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/yabisodamage242/' },
  { icon: Facebook, label: 'Facebook', href: 'https://www.facebook.com/share/1ZNwb896N7/?mibextid=wwXIfr' },
  { icon: TikTokIcon, label: 'TikTok', href: 'https://www.tiktok.com/@yabisodamage242' },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/8 bg-ink-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-3 items-start">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-brand-green/30">
                <img
                  src="/IMG_1528.jpeg"
                  alt="Logo YA BISO DAMAGE"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-display font-extrabold text-lg text-white">
                YA BISO <span className="text-gradient-brand">DAMAGE</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/50 max-w-xs">
              La livraison express de repas, pizzas, desserts artisanaux et boissons à Brazzaville.
              Livraison gratuite pour les commandes de plats uniquement. Frais calculés selon le quartier pour les autres commandes.
            </p>
            <div className="mt-5 flex gap-3">
              {SOCIALS.map((s) => (
                <motion.a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  whileHover={{ y: -3, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl glass text-white/70 hover:text-brand-gold hover:border-brand-gold/40 transition-colors"
                >
                  <s.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          <div className="md:justify-self-center">
            <h3 className="font-display font-bold text-sm uppercase tracking-[0.18em] text-white/80 mb-4">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-white/55">
              <li>
                <a
                  href="https://wa.me/242066869256"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-brand-gold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  +242 06 686 9256
                </a>
              </li>
              <li>
                <a
                  href="https://yabisodamage.pages.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-brand-gold transition-colors"
                >
                  <Globe className="w-4 h-4 text-brand-gold" />
                  yabisodamage.pages.dev
                </a>
              </li>
              <li className="text-white/40">@yabisodamage — suivez-nous partout</li>
            </ul>
          </div>

          <div className="md:justify-self-end">
            <h3 className="font-display font-bold text-sm uppercase tracking-[0.18em] text-white/80 mb-4">
              Livraison
            </h3>
            <ul className="space-y-2 text-sm text-white/55">
              {['Centre-Ville', 'Poto-Poto', 'Bacongo', 'Moungali', 'Ouenzé', 'Talangaï', 'Makélékélé'].map(
                (q) => (
                  <li key={q} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-brand-green to-brand-orange" />
                    {q}
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/40">
          <p>© {new Date().getFullYear()} YA BISO DAMAGE — Tous droits réservés.</p>
          <p>Mentions légales · Conditions générales · Paiement Mobile Money & Carte bancaire</p>
        </div>
      </div>
    </footer>
  );
}
