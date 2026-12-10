import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const LINKS = [
  { label: 'Menu', href: '#menu' },
  { label: 'Comment ça marche', href: '#etapes' },
  { label: 'Notre Histoire', href: '#histoire' },
];

export default function Navbar() {
  const { totalQty, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40">
      <div
        className={`transition-all duration-500 ${
          scrolled ? 'glass-strong shadow-2xl shadow-black/40' : 'bg-transparent'
        }`}
      >
        <nav className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16 sm:h-18">
          <a href="#" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ rotate: -8, scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-brand-green/30"
            >
              <img
                src="/IMG_1528.jpeg"
                alt="Logo YA BISO DAMAGE"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <div className="leading-tight">
              <span className="font-display font-extrabold text-base sm:text-lg text-white tracking-tight">
                YA BISO <span className="text-gradient-brand">DAMAGE</span>
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-[0.22em] text-white/50">
                Livraison express · Brazzaville
              </span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-8">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative text-sm font-medium text-white/70 hover:text-white transition-colors duration-300 after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-0 after:bg-gradient-to-r after:from-brand-green after:to-brand-orange after:rounded-full hover:after:w-full after:transition-all after:duration-300"
              >
                {link.label}
              </a>
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setOpen(true)}
            className="relative flex items-center gap-2.5 rounded-full glass px-4 sm:px-5 py-2.5 text-sm font-semibold text-white hover:border-brand-gold/40 hover:bg-white/5 transition-colors duration-300"
          >
            <ShoppingBag className="w-5 h-5 text-brand-gold" />
            <span className="hidden sm:inline">Panier</span>
            <AnimatePresence mode="popLayout">
              {totalQty > 0 && (
                <motion.span
                  key={totalQty}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="absolute -top-1.5 -right-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-gradient-to-br from-brand-green to-brand-orange px-1.5 text-xs font-bold text-white shadow-lg shadow-brand-orange/40"
                >
                  {totalQty}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </nav>
      </div>
    </header>
  );
}
