import { Link } from 'react-router-dom';
import ProductCard from '../features/catalog/ProductCard.jsx';
import { useWishlist } from '../contexts/StoreContext.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useLocale } from '../contexts/LocaleContext.jsx';

export default function WishlistPage() {
  const { wishlistIds } = useWishlist();
  const { products } = useProducts();
  const { t } = useLocale();
  const saved = products.filter((product) => wishlistIds.includes(product.id));
  return (
    <main className="page-shell shopping-page">
      <div className="shopping-heading"><h1>{t('wishlist')}</h1><span className="wishlist-count">{saved.length}</span></div>
      {saved.length === 0 ? <section className="shopping-empty"><h2>{t('emptyWishlist')}</h2><p>{t('emptyWishlistCopy')}</p><Link className="button button-primary" to="/catalog">{t('shop')}</Link></section> : <section className="product-grid">{saved.map((product) => <ProductCard key={product.id} product={product} />)}</section>}
    </main>
  );
}
