import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products.js';

const CartContext = createContext(null);
const STORAGE_KEY = 'dashora-cart-v1';

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!stored || Array.isArray(stored) || typeof stored !== 'object') return {};
    return Object.fromEntries(
      Object.entries(stored).filter(([id, quantity]) =>
        products.some((product) => product.id === id) &&
        Number.isInteger(quantity) && quantity > 0,
      ),
    );
  } catch (error) {
    console.error('Unable to read the saved Dashora cart.', error);
    return {};
  }
}

export function CartProvider({ children }) {
  const [quantities, setQuantities] = useState(readCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch (error) {
      console.error('Unable to save the Dashora cart.', error);
    }
  }, [quantities]);

  const value = useMemo(() => {
    const items = products
      .filter((product) => quantities[product.id])
      .map((product) => ({ ...product, quantity: quantities[product.id] }));
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 25;

    return {
      items,
      itemCount,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      addItem: (id) => setQuantities((current) => ({ ...current, [id]: (current[id] || 0) + 1 })),
      decreaseItem: (id) => setQuantities((current) => {
        const next = { ...current };
        if (next[id] <= 1) delete next[id];
        else next[id] -= 1;
        return next;
      }),
      removeItem: (id) => setQuantities((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      }),
      clearCart: () => setQuantities({}),
      quantityFor: (id) => quantities[id] || 0,
    };
  }, [quantities]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
