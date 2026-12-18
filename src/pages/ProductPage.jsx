import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart, useWishlist } from '../contexts/StoreContext.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useLocale } from '../contexts/LocaleContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import ProductCard from '../features/catalog/ProductCard.jsx';
import ReviewsSection from '../features/reviews/ReviewsSection.jsx';

function Facts({ title, caption, values, t }) {
  const rows = [['kcal', values.kcal, ''], ['protein', values.protein, ' г'], ['carbs', values.carbs, ' г'], ['fat', values.fat, ' г']].filter(([, value]) => value !== null && value !== undefined);
  if (!rows.length) return null;
  return (
    <div className="nutrition"><h2>{title}</h2><small>{caption}</small>
      {rows.map(([key, value, unit]) => <div className="nutrition-row" key={key}><span>{t(key)}</span><strong>{Math.round(value * 10) / 10}{unit}</strong></div>)}
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const { products, liveState, formatPrice } = useProducts();
  const { addToCart } = useCart();
  const { t, pick } = useLocale();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const [added, setAdded] = useState(false);
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    if (liveState === 'loading' && slug.startsWith('off-')) return <main className="page-shell product-state" role="status"><span className="loading-spinner" />{t('liveLoading')}</main>;
    return <main className="page-shell product-state"><p className="eyebrow">404</p><h1>{t('notFound')}</h1><Link className="text-link" to="/catalog">{t('backCatalog')}</Link></main>;
  }

  const isSaved = wishlistIds.includes(product.id);
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const code = product.source === 'api' ? product.id.split('-').pop() : '';
  const specs = [
    [t('spBrand'), product.brand], [t('spWeight'), pick(product.pack)], product.servings && [t('spServings'), product.servings],
    product.serving && [t('spServing'), pick(product.serving)], product.flavors && [t('spFlavor'), product.flavors.join(', ')], code && [t('spCode'), code],
  ].filter((row) => row && row[1]);
  const hasPer100 = product.per100 && Object.values(product.per100).some((value) => value !== null);

  return (
    <main className="page-shell product-page">
      <nav className="breadcrumbs"><Link to="/">{t('home')}</Link><span>/</span><Link to={`/catalog?category=${product.category}`}>{t(`cat_${product.category}`)}</Link><span>/</span><span>{product.name}</span></nav>
      <div className="product-detail">
        <div className="product-detail-art">{product.badge && <span className={`product-badge badge-${product.badge}`}>{t(`badge_${product.badge}`)}</span>}<ProductImage product={product} eager /></div>
        <section className="product-detail-copy">
          <p className="eyebrow">{t(`cat_${product.category}`)} · {product.brand}</p>
          <h1>{product.name}</h1>
          {product.rating > 0 && <p className="detail-rating">★ {product.rating.toFixed(1)} <span>· {product.reviews} {t('reviews')}</span></p>}
          <p className="detail-description">{pick(product.desc)}</p>
          <div className="detail-price"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <s>{formatPrice(product.oldPrice)}</s>}</div>
          <p className="stock-status"><span />{t('inStock')}</p>
          <div className="detail-actions">
            <button className="button button-primary" type="button" onClick={() => { addToCart(product.id); setAdded(true); }}>{added ? t('added') : t('add')}</button>
            <button className={`detail-wishlist${isSaved ? ' is-saved' : ''}`} type="button" onClick={() => toggleWishlist(product.id)} aria-pressed={isSaved}>{isSaved ? `♥ ${t('saved')}` : `♡ ${t('save')}`}</button>
          </div>
          {added && <p className="added-confirmation"><Link to="/cart">{t('viewCart')}</Link></p>}
          <div className="specification-list">{specs.map(([label, value]) => <div className="specification-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
        </section>
      </div>
      <div className="product-extra">
        {product.n && <Facts t={t} title={t('nutrition')} caption={t('perServing')} values={product.n} />}
        {hasPer100 && <Facts t={t} title={t('nutrition')} caption={t('per100')} values={product.per100} />}
        <div className="info-block">
          {product.composition && <><h2>{t('composition')}</h2><p>{pick(product.composition)}</p></>}
          {product.usage && <><h2>{t('usage')}</h2><p>{pick(product.usage)}</p></>}
          <p className="disclaimer">{t('disclaimer')}</p>
        </div>
      </div>
      <ReviewsSection productId={product.id} />
      {related.length > 0 && <section className="related"><h2 className="section-title">{t('related')}</h2><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
    </main>
  );
}
