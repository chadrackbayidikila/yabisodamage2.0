import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Share, ShoppingBag, X, Search } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { install } from '@/pwa';
import AccountButton from '@/components/AccountButton';

const LINKS = [
  { label: 'Menu', href: '#menu' },
  { label: 'Comment ça marche', href: '#etapes' },
  { label: 'Notre Histoire', href: '#histoire' },
];

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export default function Navbar() {
  const { totalQty, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const logoTapAt = useRef(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const checkInstalled = () => {
      const isStandalone = standaloneQuery.matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (isStandalone) setIsInstalled(true);
    };
    checkInstalled();
    standaloneQuery.addEventListener?.('change', checkInstalled);

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setShowInstallHelp(false);
    };

    if (install.prompt) setInstallPrompt(install.prompt as InstallPromptEvent);
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('scroll', onScroll);
      standaloneQuery.removeEventListener?.('change', checkInstalled);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      install.prompt = null;
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') setIsInstalled(true);
      setInstallPrompt(null);
      return;
    }
    setShowInstallHelp(true);
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40">
        <div
          className={`transition-all duration-500 ${
            scrolled ? 'glass-strong shadow-2xl shadow-black/40' : 'bg-transparent'
          }`}
        >
          <nav className="max-w-7xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-6 h-16 sm:h-18">
            <a href="#admin" onClick={(event) => { event.preventDefault(); const now = Date.now(); if (now - logoTapAt.current < 700) { window.location.hash = "admin"; logoTapAt.current = 0; } else { logoTapAt.current = now; } }} aria-label="Logo YA BISO DAMAGE — double-cliquez pour ouvrir l’administration" className="flex min-w-0 items-center gap-2 sm:gap-3 group">
              <motion.div
                whileHover={{ rotate: -8, scale: 1.08 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl overflow-hidden shadow-lg shadow-brand-green/30"
              >
                <img
                  src="/IMG_1528.jpeg"
                  alt="Logo YA BISO DAMAGE"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <div className="leading-tight min-w-0">
                <span className="font-display font-extrabold text-[13px] sm:text-lg text-white tracking-tight whitespace-nowrap">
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

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {!isInstalled && (
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={handleInstall}
                  className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand-green to-brand-orange px-2.5 sm:px-4 py-2.5 text-[11px] sm:text-sm font-bold text-white shadow-lg shadow-brand-green/20 hover:brightness-110 transition"
                  aria-label="Installer l’application YA BISO DAMAGE"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">Installer l’application</span>
                </motion.button>
              )}

              <button type="button" onClick={() => window.dispatchEvent(new Event('yb-search'))} aria-label="Rechercher" className="flex items-center rounded-full glass p-2.5 text-brand-gold">
                <Search className="w-5 h-5" />
              </button>

              <AccountButton />

              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={() => setOpen(true)}
                className="relative flex items-center gap-2 rounded-full glass px-3 sm:px-5 py-2.5 text-sm font-semibold text-white hover:border-brand-gold/40 hover:bg-white/5 transition-colors duration-300"
                aria-label={`Ouvrir le panier, ${totalQty} article(s)`}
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
            </div>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {showInstallHelp && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowInstallHelp(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="install-help-title"
              className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#101b14] p-6 text-white shadow-2xl"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">YA BISO DAMAGE</p>
                  <h2 id="install-help-title" className="mt-2 text-xl font-extrabold">Installer l’application</h2>
                </div>
                <button
                  onClick={() => setShowInstallHelp(false)}
                  className="rounded-full p-2 text-white/70 hover:bg-white/10"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/iPhone|iPad|iPod/i.test(navigator.userAgent) ? <>
              <p className="mt-4 text-sm leading-6 text-white/75">
                Dans Safari sur votre iPhone, installez YA BISO DAMAGE en quelques étapes :
              </p>
              <ol className="mt-4 space-y-3 text-sm leading-6">
                <li className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10"><Share className="h-4 w-4" /></span>
                  Appuyez sur le bouton <strong>Partager</strong> de Safari.
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10"><span className="font-bold">＋</span></span>
                  Choisissez <strong>Sur l’écran d’accueil</strong>.
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10"><Download className="h-4 w-4" /></span>
                  Appuyez sur <strong>Ajouter</strong>.
                </li>
              </ol>
              </> : <>
              <p className="mt-4 text-sm leading-6 text-white/75">
                L’installation en un clic n’est pas disponible pour le moment. Si l’application n’est pas déjà installée :
              </p>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6">
                <li>Ouvrez ce site dans <strong>Chrome</strong> (pas dans WhatsApp ni Facebook).</li>
                <li>Appuyez sur le menu <strong>⋮</strong> en haut à droite.</li>
                <li>Choisissez <strong>Installer l’application</strong> ou <strong>Ajouter à l’écran d’accueil</strong>.</li>
              </ol>
              </>}
              <button
                onClick={() => setShowInstallHelp(false)}
                className="mt-6 w-full rounded-full bg-gradient-to-r from-brand-green to-brand-orange px-5 py-3 text-sm font-bold text-white"
              >
                Compris
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
