import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Quote, Sparkles, Award, HeartHandshake } from 'lucide-react';

const VALUES = [
  { icon: Sparkles, label: 'Innovation' },
  { icon: Award, label: 'Excellence de service' },
  { icon: HeartHandshake, label: 'Fierté locale' },
];

export default function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yImage = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const yText = useTransform(scrollYProgress, [0, 1], [20, -20]);

  return (
    <section id="histoire" ref={ref} className="relative py-24 sm:py-32 scroll-mt-20 overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[28rem] h-[28rem] bg-brand-gold/8 blur-[130px] rounded-full" />
        <div className="absolute bottom-1/4 right-0 w-[24rem] h-[24rem] bg-brand-green/10 blur-[130px] rounded-full" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-16 items-center">
          <motion.div
            style={{ y: yImage }}
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.9, type: 'spring', stiffness: 50 }}
            className="relative order-2 lg:order-1"
          >
            <div className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl shadow-brand-orange/15">
              <img
                src="https://images.pexels.com/photos/40262791/pexels-photo-40262791.jpeg?auto=compress&cs=tinysrgb&h=900&w=940"
                alt="Cuisine brazzavilloise généreuse"
                loading="lazy"
                className="w-full h-[420px] sm:h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />
              <div className="absolute bottom-6 inset-x-6">
                <div className="glass-strong rounded-2xl p-5">
                  <Quote className="w-5 h-5 text-brand-gold mb-2" />
                  <p className="text-sm italic leading-relaxed text-white/90">
                    « À Brazzaville, on mérite un service rapide, accessible et fait avec passion. »
                  </p>
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-5 -right-3 sm:-right-6 glass-strong rounded-2xl px-5 py-4 shadow-xl"
            >
              <p className="font-display text-2xl font-extrabold text-gradient-brand animate-gradient-x">
                100% Congolais
              </p>
              <p className="text-xs text-white/55 mt-0.5">Fondé à Brazzaville</p>
            </motion.div>
          </motion.div>

          <motion.div style={{ y: yText }} className="order-1 lg:order-2">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="inline-block rounded-full glass px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold mb-6"
            >
              L'histoire derrière YA BISO DAMAGE
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.15] tracking-tight text-white"
            >
              Plus qu'une livraison, une vision portée par la{' '}
              <span className="text-gradient-brand animate-gradient-x">jeunesse congolaise</span>.
            </motion.h2>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-6 space-y-4 text-base leading-relaxed text-white/60"
            >
              <p>
                YA BISO DAMAGE est né à Brazzaville d'une conviction simple, portée par{' '}
                <strong className="text-white font-semibold">Chadrack BAYIDIKILA</strong>, jeune
                entrepreneur ambitieux, dynamique et passionné par l'innovation et le service
                client : chacun mérite de profiter des meilleures tables de la ville sans se
                déplacer.
              </p>
              <p>
                Étudiants pressés, travailleurs au bureau, familles réunies le soir ou amis en
                pleine soirée : tous partagent le même constat du quotidien. YA BISO DAMAGE
                répond présent avec des pizzas généreuses, des plats braisés savoureux, des
                yaourts artisanaux et des boissons glacées, livrés express — tout en valorisant
                les meilleurs restaurants et artisans locaux de la capitale.
              </p>
              <p>
                <strong className="text-white font-semibold">Et la livraison gratuite ?</strong> C’est
                notre objectif à long terme. Aujourd’hui, la livraison est payante, calculée selon
                votre quartier, et nous préférons vous le dire clairement.
              </p>
              <p>
                Derrière chaque livraison, il y a une ambition plus grande : prouver que la
                jeunesse congolaise peut bâtir des services du niveau des plus grandes plateformes
                du monde, avec la chaleur et la passion d'ici.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {VALUES.map((v) => (
                <span
                  key={v.label}
                  className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-xs font-semibold text-white/75"
                >
                  <v.icon className="w-4 h-4 text-brand-gold" />
                  {v.label}
                </span>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              className="mt-10 relative rounded-2xl glass glow-card p-6 flex items-center gap-5"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-green to-brand-orange font-display text-xl font-extrabold text-white shadow-lg shadow-brand-green/30">
                CB
              </div>
              <div>
                <p className="font-display font-bold text-lg text-white">Chadrack BAYIDIKILA</p>
                <p className="text-sm text-brand-gold font-medium">
                  Fondateur & CEO de YA BISO DAMAGE
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
