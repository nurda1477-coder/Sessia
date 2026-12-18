// Общий модуль цен: доставка и демо-цены «живых» товаров.
export const FREE_SHIPPING_FROM = 25000; // ₸
export const SHIPPING_FEE = 1500; // ₸

export function shippingFor(subtotal) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
}

// Open Food Facts не хранит цен, поэтому для «живых» товаров цена в тенге
// считается детерминированно из штрихкода и категории (демо-цена).
const BANDS = {
  protein: [9990, 29990], creatine: [6990, 16990], amino: [7990, 18990],
  pre: [8990, 19990], gainer: [12990, 32990], bars: [490, 1290], health: [3990, 12990],
};

export function livePrice(category, code) {
  let hash = 2166136261;
  for (const char of String(code)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const [low, high] = BANDS[category] || BANDS.protein;
  const raw = low + (hash % (high - low));
  return Math.min(high, Math.max(low, Math.floor(raw / 100) * 100 - 10));
}
