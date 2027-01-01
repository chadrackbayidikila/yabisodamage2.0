import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { PRODUCTS, type Product } from '@/data/products';

export type CartLine = { product: Product; qty: number };

type CartContextType = {
  lines: CartLine[];
  add: (product: Product) => void;
  remove: (id: number) => void;
  clear: () => void;
  totalQty: number;
  total: number;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  lastAdded: number | null;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Record<number, number>>({});
  const [isOpen, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<number | null>(null);

  const add = (product: Product) => {
    // Le toucher « Ajouter » permet de proposer le suivi (les navigateurs exigent un geste du client).
    if ('Notification' in window && Notification.permission === 'default') {
      try { void Notification.requestPermission(); } catch { /* non pris en charge */ }
    }
    setItems((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }));
    setLastAdded(product.id);
    window.setTimeout(() => {
      setLastAdded((current) => (current === product.id ? null : current));
    }, 900);
  };

  const remove = (id: number) => {
    setItems((prev) => {
      const next = { ...prev };
      const qty = (next[id] ?? 0) - 1;
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  };

  const clear = () => setItems({});

  const value = useMemo<CartContextType>(() => {
    const lines = Object.entries(items)
      .map(([id, qty]) => {
        const product = PRODUCTS.find((p) => p.id === Number(id));
        return product ? { product, qty } : null;
      })
      .filter((l): l is CartLine => l !== null);

    return {
      lines,
      add,
      remove,
      clear,
      totalQty: lines.reduce((sum, l) => sum + l.qty, 0),
      total: lines.reduce((sum, l) => sum + l.qty * l.product.price, 0),
      isOpen,
      setOpen,
      lastAdded,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, isOpen, lastAdded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
