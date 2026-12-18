import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../features/catalog/ProductCard.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useLocale } from '../contexts/LocaleContext.jsx';
import { CATEGORIES } from '../data/catalog.js';

export default function CatalogPage() {
  const { products, liveState } = useProducts();
  const { t } = useLocale();
  const [searchParams] = useSearchParams();
  const requested = searchParams.get('category');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(CATEGORIES.includes(requested) ? requested : 'all');
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const min = minimumPrice === '' ? 0 : Number(minimumPrice);
    const max = maximumPrice === '' ? Infinity : Number(maximumPrice);
    const list = products.filter((product) => (
      (!query || `${product.name} ${product.brand}`.toLowerCase().includes(query))
      && (category === 'all' || product.category === category)
      && product.price >= min && product.price <= max
    ));
    if (sortBy === 'price-low') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => b.popularity - a.popularity);
    return list;
  }, [products, search, category, minimumPrice, maximumPrice, sortBy]);

  function resetFilters() { setSearch(''); setCategory('all'); setMinimumPrice(''); setMaximumPrice(''); setSortBy('featured'); }

  return (
    <main className="catalog-page page-shell">
      <section className="catalog-heading">
        <div><p className="eyebrow">{t('shop')}</p><h1>{t('catalogTitle')}</h1><p className="catalog-intro">{t('catalogIntro')}</p></div>
        <div className="catalog-count"><strong>{filtered.length}</strong><span>{t('product').toLowerCase()}</span></div>
      </section>
      <section className="catalog-toolbar">
        <label className="search-field"><span className="visually-hidden">{t('search')}</span><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('search')} />{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear">×</button>}</label>
        <label className="sort-field"><span>{t('sort')}</span><select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="featured">{t('featuredSort')}</option><option value="price-low">{t('priceLow')}</option><option value="price-high">{t('priceHigh')}</option><option value="rating">{t('topRated')}</option></select></label>
      </section>
      <div className="catalog-layout">
        <aside className="catalog-filters">
          <div className="filter-title"><h2>{t('filters')}</h2><button type="button" onClick={resetFilters}>{t('reset')}</button></div>
          <fieldset className="filter-group"><legend>{t('category')}</legend>
            {['all', ...CATEGORIES].map((item) => <button className={`category-option${category === item ? ' is-active' : ''}`} key={item} type="button" onClick={() => setCategory(item)}><span>{item === 'all' ? t('allProducts') : t(`cat_${item}`)}</span>{category === item && <b>✓</b>}</button>)}
          </fieldset>
          <fieldset className="filter-group"><legend>{t('priceRange')}</legend>
            <div className="price-inputs">
              <label><span>{t('min')}</span><input type="number" min="0" placeholder="0" value={minimumPrice} onChange={(event) => setMinimumPrice(event.target.value)} /></label>
              <label><span>{t('max')}</span><input type="number" min="0" placeholder="∞" value={maximumPrice} onChange={(event) => setMaximumPrice(event.target.value)} /></label>
            </div>
          </fieldset>
        </aside>
        <section className="catalog-results">
          {liveState === 'loading' && <div className="catalog-state" role="status"><span className="loading-spinner" />{t('liveLoading')}</div>}
          {liveState === 'error' && <div className="catalog-state catalog-warning" role="status">{t('liveError')}</div>}
          {filtered.length === 0 ? <div className="catalog-state empty-state"><strong>{t('noMatches')}</strong><button className="button button-light" type="button" onClick={resetFilters}>{t('clearFilters')}</button></div> : <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
        </section>
      </div>
    </main>
  );
}
