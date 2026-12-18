import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const WishlistContext = createContext(null);
const CART_STORAGE_KEY = 'mutant-cart-v1';
const WISHLIST_STORAGE_KEY = 'mutant-wishlist-v1';
const MAX_QUANTITY = 99;

function readStoredValue(key, isValid) {
  try {
    const storedValue = window.localStorage.getItem(key);
    if (!storedValue) return [];

    const parsedValue = JSON.parse(storedValue);
    if (isValid(parsedValue)) return parsedValue;

    window.localStorage.removeItem(key);
    return [];
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Storage may be disabled by the browser; the store still works in memory.
    }
    return [];
  }
}

function isValidCart(value) {
  return Array.isArray(value) && new Set(value.map((item) => item?.id)).size === value.length && value.every((item) => (
    item
    && typeof item.id === 'string'
    && Number.isInteger(item.quantity)
    && item.quantity >= 1
    && item.quantity <= MAX_QUANTITY
    && Object.keys(item).every((key) => key === 'id' || key === 'quantity')
  ));
}

function isValidWishlist(value) {
  return Array.isArray(value) && new Set(value).size === value.length && value.every((id) => typeof id === 'string');
}

export function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => readStoredValue(CART_STORAGE_KEY, isValidCart));
  const [wishlistIds, setWishlistIds] = useState(() => readStoredValue(WISHLIST_STORAGE_KEY, isValidWishlist));

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Cart changes remain available for this visit if storage is unavailable.
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Wishlist changes remain available for this visit if storage is unavailable.
    }
  }, [wishlistIds]);

  // Функции мемоизированы, чтобы значение контекста менялось только при реальном изменении данных:
  // иначе все потребители перерисовывались бы при каждом рендере провайдера.
  const addToCart = useCallback((productId) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === productId);
      if (existingItem) {
        return currentItems.map((item) => (
          item.id === productId
            ? { id: item.id, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) }
            : item
        ));
      }
      return [...currentItems, { id: productId, quantity: 1 }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId, quantity) => {
    const safeQuantity = Math.max(1, Math.min(MAX_QUANTITY, Math.floor(Number(quantity) || 1)));
    setCartItems((currentItems) => currentItems.map((item) => (
      item.id === productId ? { id: item.id, quantity: safeQuantity } : item
    )));
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((currentItems) => currentItems.filter((item) => item.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const toggleWishlist = useCallback((productId) => {
    setWishlistIds((currentIds) => (
      currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId]
    ));
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  const cartValue = useMemo(() => ({
    cartItems,
    cartCount,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  }), [cartItems, cartCount, addToCart, updateCartQuantity, removeFromCart, clearCart]);

  const wishlistValue = useMemo(() => ({
    wishlistIds,
    toggleWishlist,
  }), [wishlistIds, toggleWishlist]);

  return (
    <CartContext.Provider value={cartValue}>
      <WishlistContext.Provider value={wishlistValue}>{children}</WishlistContext.Provider>
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside StoreProvider.');
  return value;
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error('useWishlist must be used inside StoreProvider.');
  return value;
}
