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

function Welcome() {
  return (
    <main className="welcome-screen" aria-label="Bienvenue chez vous">
      <div className="welcome-content">
        <div className="welcome-logo" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="currentColor">
            <path d="M5 4h4v13h3V4h4v13h3V4h4v14c0 5-3 8-7 9v17h-5V27c-4-1-6-4-6-9V4zm36 0v40h-5V29h-5V14c0-6 4-10 10-10z"/>
          </svg>
        </div>
        <div className="welcome-title">BIENVENUE CHEZ VOUS</div>
        <div className="welcome-dots" role="status" aria-label="Chargement du site">
          <span/><span/><span/>
        </div>
      </div>
    </main>
  );
}

startTracking();

const root = createRoot(document.getElementById('root')!);
// Lien de parrainage (?ref=CODE) : mémorisé avant l'affichage du panier.
const ref = new URLSearchParams(window.location.search).get('ref')?.toUpperCase() ?? '';
if (/^YB[A-Z0-9]{6}$/.test(ref)) {
  try { localStorage.setItem('yb-ref', ref); } catch { /* stockage indisponible */ }
}

root.render(<Welcome />);
preloadProductImages();
window.setTimeout(() => {
  root.render(<StrictMode><><App /><OrderTracking /><PaymentReturn /></></StrictMode>);
}, 5000);
