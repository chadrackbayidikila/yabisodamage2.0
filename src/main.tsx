import './pwa';
import { startTracking } from './lib/stats';
import { preloadProductImages } from './lib/preload';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import PaymentReturn from './components/PaymentReturn';
import OrderTracking from './components/OrderTracking';
import App from './App.tsx';
import './index.css';
import './welcome.css';

startTracking();

const root = createRoot(document.getElementById('root')!);
// Lien de parrainage (?ref=CODE) : mémorisé avant l'affichage du panier.
const ref = new URLSearchParams(window.location.search).get('ref')?.toUpperCase() ?? '';
if (/^YB[A-Z0-9]{6}$/.test(ref)) {
  try { localStorage.setItem('yb-ref', ref); } catch { /* stockage indisponible */ }
}

// L’animation d’ouverture est déjà dans index.html : on la laisse jouer sans la relancer.
window.setTimeout(() => document.getElementById('yb-static')?.classList.add('yb-out'), 4600);
preloadProductImages();
window.setTimeout(() => {
  root.render(<StrictMode><><App /><OrderTracking /><PaymentReturn /></></StrictMode>);
}, 5000);
