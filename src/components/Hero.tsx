import { motion } from 'framer-motion';
import { Flame, Truck, Clock, Wallet, ChevronDown, MessageCircle, UtensilsCrossed } from 'lucide-react';

const BADGES = [
  { icon: Truck, label: 'Plats seuls : livraison offerte', className: 'top-[12%] -left-2 sm:left-[6%]', delay: 0 },
  { icon: Clock, label: 'En moins de 30 min', className: 'top-[38%] -right-2 sm:right-[2%]', delay: 0.9 },
  { icon: Wallet, label: 'Mobile Money & Carte', className: 'bottom-[8%] left-[8%]', delay: 1.7 },
];

export default function Hero() {
  return (
    <section className="relative min-h-[100svh] flex items-center overflow-hidden pt-20 pb-24">
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.75, 0.5] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -left-32 w-[34rem] h-[34rem] rounded-full bg-brand-green/25 blur-[120px]"
        />
        <motion.div
          animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.4, 0.65, 0.4] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-brand-orange/20 blur-[120px]"
        />
        <motion.div
          animate={{ opacity: [0.25, 0.5, 0.25] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute top-1/3 left-1/2 w-[22rem] h-[22rem] rounded-full bg-brand-gold/10 blur-[100px]"
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-14 lg:gap-10 items-center w-full">
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold mb-7"
          >
            <Flame className="w-4 h-4" />
            Livraison offerte sur les plats seuls
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12 }}
            className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[3.6rem] leading-[1.12] tracking-tight text-white"
          >
            La faim n'attend pas.
            <br />
            <span className="text-gradient-brand animate-gradient-x">Brazzaville non plus.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24 }}
            className="mt-6 text-base sm:text-lg leading-relaxed text-white/65 max-w-xl mx-auto lg:mx-0"
          >
            Vos pizzas, yaourts artisanaux, plats chauds et canettes LOCO livrés express chez
            vous ou au bureau. Les commandes de plats seuls sont livrées gratuitement ; pour les autres
            commandes, les frais sont calculés selon votre quartier.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.36 }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
          >
            <motion.a
              href="#menu"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="group relative inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-brand-green via-brand-gold to-brand-orange bg-[length:200%_auto] px-8 py-4 font-display text-sm font-bold text-white shadow-xl shadow-brand-green/30 transition-[background-position] duration-500 hover:bg-right"
            >
              <UtensilsCrossed className="w-5 h-5" />
              Commander maintenant
            </motion.a>
            <motion.a
              href="https://wa.me/242066869256"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center gap-2.5 rounded-full glass px-8 py-4 font-display text-sm font-bold text-white hover:border-emerald-400/40 hover:bg-white/5 transition-colors duration-300"
            >
              <MessageCircle className="w-5 h-5 text-emerald-400" />
              Discuter sur WhatsApp
            </motion.a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="mt-12 flex items-center justify-center lg:justify-start gap-8"
          >
            {[
              ['Plats seuls', 'livraison à 0 FCFA'],
              ['< 30 min', 'en ville'],
              ['4.9/5', 'clients ravis'],
            ].map(([value, label]) => (
              <div key={label} className="text-center lg:text-left">
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white">{value}</p>
                <p className="text-xs text-white/50 mt-0.5">{label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.3, type: 'spring', stiffness: 60 }}
            className="relative mx-auto max-w-md lg:max-w-lg"
          >
            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl shadow-brand-green/20"
            >
              <img
                src="https://images.pexels.com/photos/7531438/pexels-photo-7531438.jpeg?auto=compress&cs=tinysrgb&h=900&w=940"
                alt="Pizza Margherita YA BISO DAMAGE"
                className="w-full h-[420px] sm:h-[480px] object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-ink-950/20" />
              <div className="absolute bottom-5 inset-x-5 flex items-end justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-brand-gold font-semibold">
                    Best-seller
                  </p>
                  <p className="font-display text-xl font-bold text-white">Pizza Margherita</p>
                </div>
                <span className="rounded-full bg-gradient-to-r from-brand-green to-brand-orange px-4 py-1.5 text-sm font-bold text-white">
                  2 599 FCFA
                </span>
              </div>
            </motion.div>

            {BADGES.map((badge) => (
              <motion.div
                key={badge.label}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
                transition={{
                  opacity: { delay: 0.8 + badge.delay * 0.3, duration: 0.5 },
                  scale: { delay: 0.8 + badge.delay * 0.3, duration: 0.5, type: 'spring' },
                  y: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: badge.delay },
                }}
                className={`absolute ${badge.className} glass-strong rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-green/30 to-brand-orange/30">
                  <badge.icon className="w-5 h-5 text-brand-gold" />
                </span>
                <span className="text-xs font-semibold text-white whitespace-nowrap">
                  {badge.label}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#menu"
        animate={{ y: [0, 8, 0], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 hover:text-white transition-colors"
        aria-label="Découvrir le menu"
      >
        <ChevronDown className="w-7 h-7" />
      </motion.a>
    </section>
  );
}
