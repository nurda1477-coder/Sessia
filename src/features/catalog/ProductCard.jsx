import { Link } from 'react-router-dom';
import { useWishlist } from '../../contexts/StoreContext.jsx';
import { useProducts } from '../../hooks/useProducts.js';
import { useLocale } from '../../contexts/LocaleContext.jsx';
import ProductImage from '../../components/ProductImage.jsx';

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { formatPrice } = useProducts();
  const { t, pick } = useLocale();
  const isSaved = wishlistIds.includes(product.id);

  return (
    <article className="product-card">
      <div className="product-art">
        {product.badge && <span className={`product-badge badge-${product.badge}`}>{t(`badge_${product.badge}`)}</span>}
        <Link className="product-art-link" to={`/product/${product.slug}`} aria-label={`${t('details')}: ${product.name}`}>
          <ProductImage product={product} />
        </Link>
        <button className={`wishlist-toggle${isSaved ? ' is-saved' : ''}`} type="button" aria-label={`${isSaved ? t('saved') : t('save')}: ${product.name}`} aria-pressed={isSaved} onClick={() => toggleWishlist(product.id)}>{isSaved ? '♥' : '♡'}</button>
      </div>
      <Link className="product-card-link" to={`/product/${product.slug}`}>
        <span className="product-category">{t(`cat_${product.category}`)} · {product.brand}</span>
        <h2>{product.name}</h2>
        <p className="product-pack">{pick(product.pack) || '\u00a0'}</p>
        <div className="product-card-meta">
          <span className="price-block"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <s>{formatPrice(product.oldPrice)}</s>}</span>
          {product.rating > 0 && <span className="product-rating">★ {product.rating.toFixed(1)} <small>({product.reviews})</small></span>}
        </div>
      </Link>
    </article>
  );
}
