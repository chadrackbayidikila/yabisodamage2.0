import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Flame } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { PRODUCTS, CATEGORIES, formatFCFA, type Product } from '@/data/products';

function ProductCard({ product, index }: { product: Product; index: number }) {
  const { add, lastAdded } = useCart();
  const justAdded = lastAdded === product.id;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.45, delay: index * 0.05, type: 'spring', stiffness: 90 }}
      className="group relative rounded-3xl overflow-hidden glass glow-card"
    >
      <motion.div
        whileHover={{ scale: 1.06, rotate: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative h-52 sm:h-56 overflow-hidden"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-transparent to-transparent" />
        {product.badge && (
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ink-950/70 backdrop-blur-md border border-brand-gold/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-gold">
            <Flame className="w-3 h-3" />
            {product.badge}
          </span>
        )}
      </motion.div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display font-bold text-base sm:text-lg text-white leading-snug">
            {product.name}
          </h3>
          <span className="shrink-0 rounded-full bg-gradient-to-r from-brand-green/20 to-brand-orange/20 border border-brand-gold/25 px-3 py-1 text-sm font-bold text-brand-gold">
            {formatFCFA(product.price)}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-white/55">{product.description}</p>

        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={() => add(product)}
          className={`mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all duration-300 ${
            justAdded
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
              : 'bg-gradient-to-r from-brand-green to-brand-orange text-white shadow-lg shadow-brand-green/20 hover:shadow-brand-orange/40 hover:brightness-110'
          }`}
        >
          <Plus
            className={`w-4 h-4 transition-transform duration-300 ${
              justAdded ? 'rotate-45' : 'group-hover:rotate-90'
            }`}
          />
          {justAdded ? 'Ajouté au panier' : 'Ajouter au panier'}
        </motion.button>
      </div>
    </motion.article>
  );
}

export default function Menu() {
  const [active, setActive] = useState<string>('all');
  const filtered = active === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === active);

  return (
    <section id="menu" className="relative py-24 sm:py-32 scroll-mt-20">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[50rem] h-[24rem] bg-brand-green/10 blur-[140px] rounded-full" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="inline-block rounded-full glass px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold mb-5">
            Notre carte
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
            Un menu qui donne <span className="text-gradient-brand animate-gradient-x">envie</span>
          </h2>
          <p className="mt-4 text-white/55 max-w-xl mx-auto">
            Pizzas généreuses, yaourts artisanaux, plats braisés et boissons glacées : tout est
            préparé avec passion. La livraison est gratuite avec les plats et calculée selon le quartier pour le reste.
          </p>
        </motion.div>

        <div className="mb-12 flex flex-wrap justify-center gap-2.5 sm:gap-3">
          {CATEGORIES.map((cat) => {
            const isActive = active === cat.id;
            return (
              <motion.button
                key={cat.id}
                whileTap={{ scale: 0.94 }}
                whileHover={{ scale: 1.04 }}
                onClick={() => setActive(cat.id)}
                className={`relative rounded-full px-5 sm:px-6 py-2.5 text-sm font-semibold transition-colors duration-300 ${
                  isActive ? 'text-white z-10' : 'text-white/60 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="category-pill"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-green to-brand-orange shadow-lg shadow-brand-green/30"
                  />
                )}
                {!isActive && (
                  <span className="absolute inset-0 rounded-full glass" />
                )}
                <span className="relative">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>

        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
