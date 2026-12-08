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
