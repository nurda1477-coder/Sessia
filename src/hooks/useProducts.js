import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react';
import { CATALOG } from '../data/catalog.js';
import { loadLiveProducts } from '../api/openFoodFacts.js';

const ProductsContext = createContext(null);

const formatPrice = (kzt) => `${Math.round(kzt).toLocaleString('ru-RU')} ₸`;

export function ProductsProvider({ children }) {
  const [live, setLive] = useState([]);
  const [liveState, setLiveState] = useState('loading'); // loading | ready | error

  useEffect(() => {
    const controller = new AbortController();
    loadLiveProducts(controller.signal)
      .then((items) => { setLive(items); setLiveState('ready'); })
      .catch(() => { if (!controller.signal.aborted) setLiveState('error'); }); // отмену ошибкой не считаем
    return () => controller.abort();
  }, []);

  const products = useMemo(() => [...CATALOG, ...live], [live]);
  const value = useMemo(() => ({ products, liveState, formatPrice }), [products, liveState]);
  return createElement(ProductsContext.Provider, { value }, children);
}

export function useProducts() {
  const value = useContext(ProductsContext);
  if (!value) throw new Error('useProducts must be used inside ProductsProvider.');
  return value;
}
