import { useEffect, useState } from 'react';
import Admin from '@/components/Admin';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Marquee from '@/components/Marquee';
import Hero from '@/components/Hero';
import Menu from '@/components/Menu';
import HowItWorks from '@/components/HowItWorks';
import Story from '@/components/Story';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash);
      if (window.location.hash === '#admin') window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const recoveryLink = window.location.hash.includes('type=recovery') || window.location.hash.includes('access_token=');
  if (hash === '#admin' || recoveryLink) return <Admin />;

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
