import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Flame, LayoutGrid, Pizza, Milk, UtensilsCrossed, CupSoda } from 'lucide-react';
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

const categoryIcons = {
  all: LayoutGrid,
  pizzas: Pizza,
  yaourts: Milk,
  plats: UtensilsCrossed,
  boissons: CupSoda,
};

export default function Menu() {
  const [active, setActive] = useState<string>('all');
  const sectionRef = useRef<HTMLElement>(null);
  const [barVisible, setBarVisible] = useState(true);

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY);
    let anchor = lastY;
    let direction = 0;
    let userInteracted = false;
    const enable = () => { userInteracted = true; };
    const update = () => {
      const y = Math.max(0, window.scrollY);
      if (!userInteracted) { lastY = y; anchor = y; return; }
      const delta = y - lastY;
      if (delta !== 0) {
        const nextDirection = delta > 0 ? 1 : -1;
        if (nextDirection !== direction) {
          anchor = lastY;
          direction = nextDirection;
        }
        if (Math.abs(y - anchor) >= 10) setBarVisible(direction < 0);
      }
      if (y <= 0) setBarVisible(true);
      lastY = y;
    };
    window.addEventListener('touchstart', enable, { passive: true });
    window.addEventListener('wheel', enable, { passive: true });
    window.addEventListener('keydown', enable);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('touchstart', enable);
      window.removeEventListener('wheel', enable);
      window.removeEventListener('keydown', enable);
      window.removeEventListener('scroll', update);
    };
  }, []);

  const selectCategory = (id: string) => {
    setActive(id);
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect && (rect.top > 0 || rect.bottom < 100)) {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filtered = active === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === active);

  return (
    <section ref={sectionRef} id="menu" className="relative pt-24 pb-28 sm:pt-32 sm:pb-32 scroll-mt-20">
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

        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      {createPortal(
      <AnimatePresence initial={false}>
        {barVisible && (
          <motion.nav
            aria-label="Catégories du menu"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-x-0 bottom-0 z-[9999] border-t border-white/15 bg-ink-950/95 backdrop-blur-xl"
            style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 9999, backgroundColor: '#0b1711', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          >
            <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-2">
              {CATEGORIES.map((cat) => {
                const Icon = categoryIcons[cat.id];
                const isActive = active === cat.id;
                const label = cat.id === 'yaourts' ? 'Yaourts' : cat.id === 'plats' ? 'Plats' : cat.label;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={cat.label}
                    onClick={() => selectCategory(cat.id)}
                    className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors ${isActive ? 'bg-gradient-to-r from-brand-green to-brand-orange text-white' : 'text-white/65 hover:text-white'}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
}  const [barVisible, setBarVisible] = useState(true);

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY);
    let anchor = lastY;
    let direction = 0;
    const update = () => {
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      if (delta !== 0) {
        const nextDirection = delta > 0 ? 1 : -1;
        if (nextDirection !== direction) {
          anchor = lastY;
          direction = nextDirection;
        }
        if (Math.abs(y - anchor) >= 10) {
          setBarVisible(direction < 0);
        }
      }
      if (y <= 0) setBarVisible(true);
      lastY = y;
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const selectCategory = (id: string) => {
    setActive(id);
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect && (rect.top > 0 || rect.bottom < 100)) {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filtered = active === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === active);

  return (
    <section ref={sectionRef} id="menu" className="relative pt-24 pb-28 sm:pt-32 sm:pb-32 scroll-mt-20">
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

        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <AnimatePresence initial={false}>
        {barVisible && (
          <motion.nav
            aria-label="Catégories du menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-ink-950/95 backdrop-blur-xl"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          >
            <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-2">
              {CATEGORIES.map((cat) => {
                const Icon = categoryIcons[cat.id];
                const isActive = active === cat.id;
                const label = cat.id === 'yaourts' ? 'Yaourts' : cat.id === 'plats' ? 'Plats' : cat.label;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={cat.label}
                    onClick={() => selectCategory(cat.id)}
                    className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors ${isActive ? 'bg-gradient-to-r from-brand-green to-brand-orange text-white' : 'text-white/65 hover:text-white'}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>, document.body
      )}
    </section>
  );
}
