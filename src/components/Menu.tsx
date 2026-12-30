import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Flame, LayoutGrid, Pizza, Milk, UtensilsCrossed, CupSoda, CakeSlice, Search as SearchIcon, Clock } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUnavailable } from '@/lib/availability';
import { PRODUCTS, CATEGORIES, formatFCFA, prepDelay, type Product } from '@/data/products';
import Search from '@/components/Search';
import { PRODUCT_IMAGE_SOURCES } from '@/data/product-images.generated';

export function getProductImageSources(product: Product) {
  if (product.srcSet) return { src: product.image, srcSet: product.srcSet };

  const localSource = PRODUCT_IMAGE_SOURCES[product.id];
  if (localSource) return localSource;

  const source = product.image;
  try {
    const original = new URL(source);
    const isUnsplash = original.hostname === 'images.unsplash.com';
    const isPexels = original.hostname === 'images.pexels.com';

    if (!isUnsplash && !isPexels) return { src: source, srcSet: undefined };

    const build = (width: number) => {
      const url = new URL(source);
      url.searchParams.set('w', String(width));
      if (isPexels) url.searchParams.set('h', String(Math.round(width * 0.69)));
      if (isUnsplash) {
        url.searchParams.set('q', '78');
        url.searchParams.set('auto', 'format');
      }
      return url.toString();
    };

    return {
      src: build(800),
      srcSet: `${build(480)} 480w, ${build(800)} 800w`,
    };
  } catch {
    return { src: source, srcSet: undefined };
  }
}

function ProductCard({ product, index, unavailable }: { product: Product; index: number; unavailable: boolean }) {
  const { add, lastAdded } = useCart();
  const justAdded = lastAdded === product.id;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.24, delay: Math.min(index, 2) * 0.02, ease: 'easeOut' }}
      className="group relative rounded-3xl overflow-hidden glass glow-card"
    >
      <motion.div
        whileHover={{ scale: 1.06, rotate: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative h-52 sm:h-56 overflow-hidden"
      >
        <img
          {...getProductImageSources(product)}
          alt={product.name}
          width={800}
          height={560}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
          loading={index < 2 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(event) => {
            const image = event.currentTarget;
            image.onerror = null;
            image.removeAttribute('srcset');
            image.src = '/images/image-fallback.svg';
          }}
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
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-white/70"><Clock className="h-3.5 w-3.5" />{prepDelay(product)}</p>
        {product.partner && (
          <p className="mt-2 text-xs font-semibold text-brand-gold">Partenaire : {product.partner}</p>
        )}

        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={() => add(product)}
          disabled={unavailable}
          className={`disabled:cursor-not-allowed disabled:opacity-40 disabled:grayscale mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all duration-300 ${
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
          {unavailable ? 'Indisponible' : justAdded ? 'Ajouté au panier' : 'Ajouter au panier'}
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
  patisserie: CakeSlice,
};

export default function Menu() {
  const [active, setActive] = useState<string>('all');
  const unavailable = useUnavailable();
  const sectionRef = useRef<HTMLElement>(null);
  const [barVisible, setBarVisible] = useState(true);
  const [atFooter, setAtFooter] = useState(false);
  const [searching, setSearching] = useState(false);

  // La barre disparaît dès que le bas de page est à l’écran.
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setAtFooter(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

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

  const productsRef = useRef<HTMLDivElement>(null);
  const [scrollRequest, setScrollRequest] = useState(0);

  const selectCategory = (id: string) => {
    setActive(id);
    setScrollRequest((n) => n + 1);
  };

  useEffect(() => {
    if (scrollRequest === 0) return;
    const frame = window.requestAnimationFrame(() => {
      const target = productsRef.current;
      if (target) {
        const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - 96);
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [active, scrollRequest]);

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
            préparé avec passion. La livraison est gratuite pour les commandes de plats uniquement et calculée selon le quartier pour le reste.
          </p>
        </motion.div>

        <motion.div key={active} ref={productsRef} className="scroll-mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} unavailable={unavailable.has(product.id)} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      {createPortal(
      <AnimatePresence initial={false}>
        {barVisible && !atFooter && (
          <motion.nav
            aria-label="Catégories du menu"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-x-0 bottom-0 z-[45] border-t border-white/15 bg-ink-950/95 backdrop-blur-xl"
            style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 45, backgroundColor: '#0b1711', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          >
            <div className="mx-auto flex max-w-xl items-center gap-3 px-3 py-2">
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                    className={`flex min-h-12 min-w-[4.5rem] shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-xs font-semibold transition-colors ${isActive ? 'bg-gradient-to-r from-brand-green to-brand-orange text-white' : 'text-white/65 hover:text-white'}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
              <button type="button" aria-label="Rechercher" onClick={() => setSearching(true)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-green to-brand-orange text-white shadow-lg shadow-brand-green/30">
                <SearchIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </motion.nav>
        )}
        </AnimatePresence>,
        document.body
      )}
      {searching && createPortal(<Search unavailable={unavailable} onClose={() => setSearching(false)} />, document.body)}
    </section>
  );
}
