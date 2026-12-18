// Бесплатный открытый API Open Food Facts (ключ не нужен): реальные фото и состав товаров.
import { livePrice } from '../shared/pricing.js';
import { safeImageUrl } from '../shared/safeUrl.js';

const SEARCH = 'https://world.openfoodfacts.org/cgi/search.pl';

const QUERIES = [
  { category: 'protein', term: 'whey protein powder', match: /protein|whey|isolate|casein|протеин/i, color: '#ff3b1f', shape: 'tub' },
  { category: 'creatine', term: 'creatine monohydrate', match: /creatine|креатин/i, color: '#00b8b8', shape: 'tub' },
  { category: 'amino', term: 'bcaa amino acids', match: /bcaa|amino|eaa|leucine|аминокисл/i, color: '#ff7a00', shape: 'tub' },
  { category: 'pre', term: 'pre workout', match: /pre.?workout|preworkout|pump|caffeine/i, color: '#d50000', shape: 'tub' },
  { category: 'gainer', term: 'mass gainer', match: /gainer|mass|weight/i, color: '#ffb300', shape: 'bag' },
  { category: 'bars', term: 'protein bar', match: /protein|bar|батончик/i, color: '#6d4c41', shape: 'box' },
];

function mapProduct(raw, query) {
  const code = String(raw.code || '');
  const name = String(raw.product_name || '').trim();
  const image = safeImageUrl(raw.image_front_url || raw.image_url || ''); // только http(s), как https
  if (!/^\d{6,14}$/.test(code) || !name || name.length > 80 || !image || !query.match.test(name)) return null;
  const nutriments = raw.nutriments || {};
  const num = (key) => (Number.isFinite(Number(nutriments[key])) ? Number(nutriments[key]) : null);
  return {
    id: `off-${query.category}-${code}`,
    slug: `off-${query.category}-${code}`,
    source: 'api',
    category: query.category,
    shape: query.shape,
    color: query.color,
    label: String(raw.brands || '').split(',')[0].trim().toUpperCase().slice(0, 14) || 'SPORT',
    name,
    brand: String(raw.brands || '').split(',')[0].trim() || '—',
    image,
    price: livePrice(query.category, code),
    rating: 0,
    reviews: 0,
    popularity: 0,
    badge: 'live',
    inStock: true,
    pack: raw.quantity ? { ru: raw.quantity, en: raw.quantity } : null,
    per100: { protein: num('proteins_100g'), carbs: num('carbohydrates_100g'), fat: num('fat_100g'), kcal: num('energy-kcal_100g'), sugars: num('sugars_100g') },
    composition: raw.ingredients_text ? { ru: raw.ingredients_text, en: raw.ingredients_text } : null,
    desc: { ru: 'Товар из открытой базы Open Food Facts. Цена в тенге — демонстрационная.', en: 'Product from the Open Food Facts open database. The tenge price is a demo value.' },
  };
}

async function fetchQuery(query, signal) {
  const params = new URLSearchParams({
    search_terms: query.term, search_simple: '1', action: 'process', json: '1', page_size: '24',
    sort_by: 'unique_scans_n', fields: 'code,product_name,brands,image_front_url,image_url,quantity,nutriments,ingredients_text',
  });
  const response = await fetch(`${SEARCH}?${params}`, { signal });
  if (!response.ok) throw new Error(`Open Food Facts: ${response.status}`);
  const data = await response.json();
  return (data.products || []).map((item) => mapProduct(item, query)).filter(Boolean).slice(0, 8);
}

// signal приходит из useEffect: при уходе со страницы запрос отменяется (AbortController).
// Отдельный таймаут не даёт запросу висеть вечно. Ответы нигде не кэшируются.
export async function loadLiveProducts(signal) {
  const timed = AbortSignal.any([signal, AbortSignal.timeout(12000)]);
  const results = await Promise.allSettled(QUERIES.map((query) => fetchQuery(query, timed)));
  signal.throwIfAborted();
  const items = [];
  const seen = new Set();
  for (const result of results) {
    if (result.status !== 'fulfilled') continue;
    for (const item of result.value) if (!seen.has(item.id)) { seen.add(item.id); items.push(item); }
  }
  if (!items.length) throw new Error('Open Food Facts returned no products.');
  return items;
}
