import { lazy, Suspense, useEffect, useState } from 'react';
import { isRecoveryLink } from '@/lib/stats';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Marquee from '@/components/Marquee';
import Hero from '@/components/Hero';
import Menu from '@/components/Menu';
import HowItWorks from '@/components/HowItWorks';
import Story from '@/components/Story';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

// Le tableau de bord n'est téléchargé que lorsqu'on ouvre #admin.
const Admin = lazy(() => import('@/components/Admin').catch(() => ({
  default: () => <button type="button" className="m-6 underline text-white" onClick={() => window.location.reload()}>Chargement impossible. Toucher pour réessayer.</button>,
})));

export default function App() {
  const [hash, setHash] = useState(() => (isRecoveryLink ? '#admin' : window.location.hash));
  useEffect(() => {
    const update = () => {
      // Ignore l'effacement du fragment par Supabase après un lien de récupération.
      if (isRecoveryLink && !window.location.hash) return;
      setHash(window.location.hash);
      if (window.location.hash === '#admin') window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  if (hash === '#admin') return <Suspense fallback={<p className="p-6 text-white">Chargement…</p>}><Admin /></Suspense>;

  return (
    <CartProvider>
      <div className="min-h-screen bg-ink-950 text-white overflow-x-hidden">
        <Marquee />
        <Navbar />
        <main>
          <Hero />
          <Menu />
          <HowItWorks />
          <Story />
        </main>
        <Footer />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
