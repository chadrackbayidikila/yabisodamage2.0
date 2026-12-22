import { lazy, Suspense } from 'react';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Marquee from '@/components/Marquee';
import Hero from '@/components/Hero';
import Menu from '@/components/Menu';
import HowItWorks from '@/components/HowItWorks';
import Story from '@/components/Story';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

const AdminDashboard = lazy(() => import('@/components/AdminDashboard'));

export default function App() {
  if (new URLSearchParams(window.location.search).get('admin') === 'preview') {
    return <Suspense fallback={<p>Chargement du tableau de bord…</p>}><AdminDashboard /></Suspense>;
  }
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
