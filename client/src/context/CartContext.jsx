import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'pethub_cart';

const readCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, qty = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item._id === product._id);
      if (existing) {
        return current.map((item) =>
          item._id === product._id
            ? { ...item, qty: Math.min(item.qty + qty, product.stock ?? 99) }
            : item
        );
      }
      return [
        ...current,
        {
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock ?? 99,
          qty: Math.max(1, qty),
        },
      ];
    });
  };

  const updateQty = (id, qty) =>
    setItems((current) =>
      current.map((item) =>
        item._id === id
          ? { ...item, qty: Math.max(1, Math.min(Number(qty) || 1, item.stock ?? 99)) }
          : item
      )
    );

  const removeItem = (id) => setItems((current) => current.filter((item) => item._id !== id));
  const clearCart = () => setItems([]);

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 49;
    return {
      items,
      count,
      subtotal,
      shipping,
      total: subtotal + shipping,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
