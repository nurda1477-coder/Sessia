import { Link, Route, Routes } from 'react-router-dom';
import { StoreProvider, useCart, useWishlist } from '../contexts/StoreContext.jsx';
import { LocaleProvider, useLocale } from '../contexts/LocaleContext.jsx';
import { ProductsProvider } from '../hooks/useProducts.js';
import { ReviewsProvider } from '../features/reviews/ReviewsContext.jsx';
import CartPage from '../pages/CartPage.jsx';
import CatalogPage from '../pages/CatalogPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import SecurityPage from '../pages/SecurityPage.jsx';
import CheckoutPage from '../pages/CheckoutPage.jsx';
import ProductPage from '../pages/ProductPage.jsx';
import WishlistPage from '../pages/WishlistPage.jsx';
import GymBackground from '../components/GymBackground.jsx';

function NotFoundPage() {
  const { t } = useLocale();
  return <main className="page-shell product-state"><p className="eyebrow">404</p><h1>{t('notFound')}</h1><Link className="text-link" to="/">{t('home')}</Link></main>;
}

function AppLayout() {
  const { t, language, setLanguage } = useLocale();
  const { cartCount } = useCart();
  const { wishlistIds } = useWishlist();

  return (
    <div className="site-frame">
      <GymBackground />
      <header className="site-header page-shell">
        <Link className="brand" to="/" aria-label="Mutant"><span className="brand-mark">M</span>MUTANT</Link>
        <nav className="main-nav"><Link to="/catalog">{t('shop')}</Link>{['protein', 'creatine', 'gainer'].map((category) => <Link key={category} to={`/catalog?category=${category}`}>{t(`cat_${category}`)}</Link>)}</nav>
        <div className="header-actions">
          <label className="language-select"><span className="visually-hidden">{t('language')}</span><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t('language')}><option value="kk">ҚАЗ</option><option value="ru">РУС</option><option value="en">ENG</option></select></label>
          <Link className="wishlist-nav" to="/wishlist" aria-label={`${t('wishlist')}, ${wishlistIds.length}`}>♡ <span>{wishlistIds.length}</span></Link>
          <Link className="cart-link" to="/cart">{t('bag')} <span>{cartCount}</span></Link>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/security" element={<SecurityPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <footer className="site-footer page-shell"><span>© 2026 MUTANT</span><span>{t('source')}</span><Link to="/security">{t('security')}</Link><span>{t('disclaimer')}</span></footer>
    </div>
  );
}

export default function App() {
  return <LocaleProvider><StoreProvider><ProductsProvider><ReviewsProvider><AppLayout /></ReviewsProvider></ProductsProvider></StoreProvider></LocaleProvider>;
}
