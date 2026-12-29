import { motion } from 'framer-motion';
import { UtensilsCrossed, MapPin, Truck } from 'lucide-react';

const STEPS = [
  {
    icon: UtensilsCrossed,
    title: 'Choisissez vos envies',
    text: 'Pizzas, plats chauds, yaourts maison ou boissons bien fraîches : composez votre commande en quelques secondes.',
    accent: 'from-brand-green to-emerald-400',
  },
  {
    icon: MapPin,
    title: 'Partagez votre position GPS en 1 clic',
    text: 'Centre-Ville, Poto-Poto, Bacongo, Moungali, Ouenzé, Talangaï, Makélékélé… votre livreur vous trouve partout.',
    accent: 'from-brand-gold to-brand-orange',
  },
  {
    icon: Truck,
    title: 'Livraison rapide, frais transparents',
    text: 'Les commandes de plats seuls sont livrées gratuitement. Pour les autres commandes, les frais sont calculés selon votre quartier.',
    accent: 'from-brand-orange to-rose-400',
  },
];

export default function HowItWorks() {
  return (
    <section id="etapes" className="relative py-24 sm:py-32 scroll-mt-20 overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/4 -right-32 w-[26rem] h-[26rem] bg-brand-orange/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 -left-32 w-[26rem] h-[26rem] bg-brand-green/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="inline-block rounded-full glass px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold mb-5">
            Simple & rapide
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Comment ça <span className="text-gradient-brand animate-gradient-x">marche</span>
          </h2>
        </motion.div>

        <div className="relative grid md:grid-cols-3 gap-8 md:gap-6">
          <div className="hidden md:block absolute top-16 left-[16%] right-[16%] h-px bg-gradient-to-r from-brand-green/50 via-brand-gold/50 to-brand-orange/50" />

          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: i * 0.18, type: 'spring', stiffness: 60 }}
              className="relative group"
            >
              <div className="glass glow-card rounded-3xl p-8 h-full transition-transform duration-500 group-hover:-translate-y-2">
                <div className="relative mb-6">
                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${step.accent} shadow-lg`}
                  >
                    <step.icon className="w-7 h-7 text-white" strokeWidth={2.2} />
                  </motion.div>
                  <span className="absolute -top-2 -right-0 font-display text-6xl font-extrabold text-white/[0.06] select-none">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-white mb-3">{step.title}</h3>
                <p className="text-sm leading-relaxed text-white/55">{step.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
