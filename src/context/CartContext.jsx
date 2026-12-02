import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'gm_cart_v1';
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan jika storage browser tidak tersedia
    }
  }, [items]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const addItem = useCallback(
    (product, quantity = 1) => {
      const qty = Number(quantity);
      const maxStock = Number(product.stock) || 0;

      if (!Number.isInteger(qty) || qty <= 0) {
        const msg = 'Jumlah pembelian harus minimal 1';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      if (maxStock <= 0) {
        const msg = `Stok "${product.name}" sedang habis`;
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const existing = items.find((item) => item.id === product.id);
      const nextQty = (existing ? existing.quantity : 0) + qty;

      if (nextQty > maxStock) {
        const msg = `Jumlah melebihi stok tersedia (sisa stok: ${maxStock})`;
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const unitPrice = product.discount_price ?? product.effective_price ?? product.price;

      setItems((prev) => {
        const found = prev.find((item) => item.id === product.id);
        if (found) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + qty, stock: maxStock, price: unitPrice }
              : item
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            publisher: product.publisher,
            age_range: product.age_range,
            image_url: product.image_url,
            price: unitPrice,
            normal_price: product.price,
            stock: maxStock,
            is_preorder: Boolean(product.is_preorder),
            preorder_estimate: product.preorder_estimate || null,
            quantity: qty,
          },
        ];
      });

      showToast(`"${product.name}" ditambahkan ke keranjang`, 'success');
      return { ok: true };
    },
    [items, showToast]
  );

  const updateQuantity = useCallback(
    (productId, nextQuantity) => {
      const qty = Number(nextQuantity);
      const target = items.find((item) => item.id === productId);
      if (!target) return { ok: false, message: 'Produk tidak ditemukan di keranjang' };

      if (!Number.isInteger(qty) || qty <= 0) {
        const msg = 'Jumlah pembelian harus minimal 1';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      if (qty > target.stock) {
        const msg = `Jumlah melebihi stok tersedia (sisa stok: ${target.stock})`;
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      setItems((prev) => prev.map((item) => (item.id === productId ? { ...item, quantity: qty } : item)));
      return { ok: true };
    },
    [items, showToast]
  );

  const removeItem = useCallback(
    (productId) => {
      const target = items.find((item) => item.id === productId);
      setItems((prev) => prev.filter((item) => item.id !== productId));
      if (target) {
        showToast(`"${target.name}" dihapus dari keranjang`, 'info');
      }
    },
    [items, showToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => {
    const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotalAmount = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    return { totalItems, subtotalAmount };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      totalItems: summary.totalItems,
      subtotalAmount: summary.subtotalAmount,
      toast,
      showToast,
      dismissToast: () => setToast(null),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, summary, toast, showToast, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart harus dipanggil di dalam CartProvider');
  }
  return ctx;
}
