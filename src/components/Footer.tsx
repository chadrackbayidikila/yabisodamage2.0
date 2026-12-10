import { motion } from 'framer-motion';
import { MessageCircle, Globe, Instagram, Facebook, Twitter } from 'lucide-react';

const SOCIALS = [
  { icon: Instagram, label: 'Instagram', href: 'https://instagram.com/yabisodamage' },
  { icon: Facebook, label: 'Facebook', href: 'https://facebook.com/yabisodamage' },
  { icon: Twitter, label: 'X / Twitter', href: 'https://x.com/yabisodamage' },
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
              Livraison gratuite avec les plats. Frais calculés selon le quartier pour les autres commandes.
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
          <p>Mentions légales · Conditions générales · Paiement Mobile Money & Cash</p>
        </div>
      </div>
    </footer>
  );
}
