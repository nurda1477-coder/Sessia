import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/StoreContext.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useLocale } from '../contexts/LocaleContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { FREE_SHIPPING_FROM, shippingFor } from '../shared/pricing.js';

export default function CartPage() {
  const { cartItems, updateCartQuantity, removeFromCart } = useCart();
  const { products, liveState, formatPrice } = useProducts();
  const { t } = useLocale();
  const byId = new Map(products.map((product) => [product.id, product]));
  const items = cartItems.map((item) => ({ ...item, product: byId.get(item.id) })).filter((item) => item.product);

  useEffect(() => {
    // Убираем из корзины только товары, которых точно больше нет (живые — после загрузки API).
    cartItems.forEach((item) => { if (!byId.has(item.id) && (!item.id.startsWith('off-') || liveState === 'ready')) removeFromCart(item.id); });
  }, [cartItems, liveState]); // eslint-disable-line react-hooks/exhaustive-deps

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = shippingFor(subtotal);

  return (
    <main className="page-shell shopping-page">
      <div className="shopping-heading"><h1>{t('yourBag')}</h1><Link className="text-link" to="/catalog">{t('continueShop')}</Link></div>
      {items.length === 0 ? (
        <section className="shopping-empty"><h2>{t('bagEmptyTitle')}</h2><p>{t('bagEmptyCopy')}</p><Link className="button button-primary" to="/catalog">{t('shop')}</Link></section>
      ) : (
        <div className="shopping-layout">
          <section className="bag-items">
            {items.map(({ id, quantity, product }) => (
              <article className="bag-item" key={id}>
                <Link className="bag-item-image" to={`/product/${product.slug}`}><ProductImage product={product} /></Link>
                <div className="bag-item-info"><span className="product-category">{t(`cat_${product.category}`)}</span><Link to={`/product/${product.slug}`}><h2>{product.name}</h2></Link><span className="bag-unit-price">{formatPrice(product.price)}</span><button className="remove-item" type="button" onClick={() => removeFromCart(id)}>{t('remove')}</button></div>
                <div className="quantity-control"><button type="button" aria-label="−" onClick={() => (quantity <= 1 ? removeFromCart(id) : updateCartQuantity(id, quantity - 1))}>−</button><span>{quantity}</span><button type="button" aria-label="+" onClick={() => updateCartQuantity(id, quantity + 1)}>+</button></div>
                <strong className="bag-line-total">{formatPrice(product.price * quantity)}</strong>
              </article>
            ))}
          </section>
          <aside className="order-summary">
            <h2>{t('orderSummary')}</h2>
            <div><span>{t('subtotal')}</span><strong>{formatPrice(subtotal)}</strong></div>
            <div><span>{t('shipping')}</span><strong>{shipping === 0 ? t('free') : formatPrice(shipping)}</strong></div>
            {shipping > 0 && <p className="shipping-note">{t('addForShipping').replace('{amount}', formatPrice(FREE_SHIPPING_FROM - subtotal))}</p>}
            <div className="summary-total"><span>{t('total')}</span><strong>{formatPrice(subtotal + shipping)}</strong></div>
            <Link className="button button-primary checkout-button" to="/checkout">{t('checkout')} →</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
