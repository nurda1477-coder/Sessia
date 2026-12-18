import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useCart } from '../contexts/StoreContext.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useLocale } from '../contexts/LocaleContext.jsx';
import { shippingFor } from '../shared/pricing.js';
import { formatCardNumber, formatExpiry, validateAll, validators } from '../shared/validation.js';

const EMPTY = { firstName: '', lastName: '', email: '', phone: '', city: '', address: '', postalCode: '', cardNumber: '', cardExpiry: '', cardCvc: '' };

// Номер заказа — просто случайное число для демо; сервера, который его принял бы, нет.
function makeOrderNumber() {
  const [random] = crypto.getRandomValues(new Uint32Array(1));
  return `MT-${String(random % 1000000).padStart(6, '0')}`;
}

function Field({ name, label, value, error, onChange, onBlur, wide, ...inputProps }) {
  return (
    <label className={wide ? 'form-wide' : undefined}>{label}
      <input id={`field-${name}`} name={name} value={value} onChange={onChange} onBlur={onBlur} aria-invalid={Boolean(error)} aria-describedby={error ? `error-${name}` : undefined} {...inputProps} />
      {error && <span className="field-error" id={`error-${name}`} role="alert">{error}</span>}
    </label>
  );
}

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const { products, liveState, formatPrice } = useProducts();
  const { t } = useLocale();
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [order, setOrder] = useState(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Цены берём из каталога по id: в корзине (localStorage) хранятся только id и количество.
  const productById = new Map(products.map((product) => [product.id, product]));
  const items = cartItems.map((item) => ({ ...item, product: productById.get(item.id) })).filter((item) => item.product);
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const shipping = shippingFor(subtotal);
  const errors = validateAll(values);

  const showError = (field) => ((touched[field] || submitted) && errors[field] ? t(errors[field]) : '');
  const handleChange = (field, format = (v) => v) => (event) => setValues((current) => ({ ...current, [field]: format(event.target.value) }));
  const handleBlur = (field) => () => setTouched((current) => ({ ...current, [field]: true }));
  const field = (name, label, extra = {}) => ({ name, label, value: values[name], error: showError(name), onChange: handleChange(name, extra.format), onBlur: handleBlur(name), ...extra, format: undefined });

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    const firstInvalid = Object.keys(validators).find((name) => errors[name]);
    if (firstInvalid) { document.getElementById(`field-${firstInvalid}`)?.focus(); return; }

    // Имитация оплаты: никакого запроса не отправляется, данные остаются в браузере.
    setIsPaying(true);
    timer.current = window.setTimeout(() => {
      setOrder({
        number: makeOrderNumber(),
        city: values.city.trim(),
        total: subtotal + shipping,
        lines: items.map(({ id, quantity, product }) => ({ id, quantity, name: product.name, sum: product.price * quantity })),
      });
      setValues(EMPTY); // номер карты и остальное стираем сразу
      setTouched({});
      clearCart();
      setIsPaying(false);
    }, 900);
  }

  if (order) {
    return (
      <main className="page-shell order-success">
        <span className="success-check" aria-hidden="true">✓</span>
        <p className="eyebrow">{t('demoOrder')}</p>
        <h1>{t('orderThanks')}</h1>
        <div className="order-number">{t('orderNumber')} <strong>{order.number}</strong></div>
        <ul className="order-lines">{order.lines.map((line) => <li key={line.id}><span>{line.name} × {line.quantity}</span><strong>{formatPrice(line.sum)}</strong></li>)}</ul>
        <p className="order-total">{t('total')}: <strong>{formatPrice(order.total)}</strong> · {order.city}</p>
        <p className="demo-note">{t('demoNote')}</p>
        <Link className="button button-primary" to="/catalog">{t('shop')} <span aria-hidden="true">↗</span></Link>
      </main>
    );
  }
  if (liveState === 'loading' && cartItems.some((item) => item.id.startsWith('off-')) && items.length < cartItems.length) return <main className="page-shell product-state" role="status"><span className="loading-spinner" />{t('liveLoading')}</main>;
  if (items.length === 0) return <Navigate to="/cart" replace />;

  return (
    <main className="page-shell checkout-page">
      <div className="shopping-heading"><div><h1>{t('checkout')}</h1></div><Link className="text-link" to="/cart">{t('backBag')}</Link></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <section className="checkout-section"><h2>{t('contactDetails')}</h2><div className="form-grid">
            <Field {...field('firstName', t('firstName'), { autoComplete: 'given-name', maxLength: 60 })} />
            <Field {...field('lastName', t('lastName'), { autoComplete: 'family-name', maxLength: 60 })} />
            <Field {...field('email', t('email'), { type: 'email', autoComplete: 'email', maxLength: 120, wide: true })} />
            <Field {...field('phone', t('phone'), { type: 'tel', autoComplete: 'tel', inputMode: 'tel', maxLength: 18, placeholder: '+7 700 000 00 00', wide: true })} />
          </div></section>
          <section className="checkout-section"><h2>{t('deliveryAddress')}</h2><div className="form-grid">
            <Field {...field('address', t('streetAddress'), { autoComplete: 'street-address', maxLength: 120, wide: true })} />
            <Field {...field('city', t('city'), { autoComplete: 'address-level2', maxLength: 80 })} />
            <Field {...field('postalCode', t('postalCode'), { autoComplete: 'postal-code', inputMode: 'numeric', maxLength: 6, placeholder: '050000' })} />
          </div></section>
          <section className="checkout-section"><h2>{t('paymentMethod')}</h2>
            <p className="demo-note">{t('payDemoCopy')}</p>
            <div className="form-grid">
              <Field {...field('cardNumber', t('cardNumber'), { format: formatCardNumber, autoComplete: 'off', inputMode: 'numeric', maxLength: 23, placeholder: '4242 4242 4242 4242', wide: true })} />
              <Field {...field('cardExpiry', t('cardExpiry'), { format: formatExpiry, autoComplete: 'off', inputMode: 'numeric', maxLength: 5, placeholder: 'MM/YY' })} />
              <Field {...field('cardCvc', t('cardCvc'), { format: (v) => v.replace(/\D/g, '').slice(0, 3), autoComplete: 'off', inputMode: 'numeric', maxLength: 3, placeholder: '123', type: 'password' })} />
            </div>
          </section>
          <button className="button button-primary place-order-button" type="submit" disabled={isPaying}>{isPaying ? t('processing') : t('placeOrder')} <span aria-hidden="true">→</span></button>
        </form>
        <aside className="order-summary checkout-summary"><h2>{t('orderSummary')}</h2>{items.map(({ id, quantity, product }) => <div className="checkout-line" key={id}><span>{product.name} <small>× {quantity}</small></span><strong>{formatPrice(product.price * quantity)}</strong></div>)}<div><span>{t('subtotal')}</span><strong>{formatPrice(subtotal)}</strong></div><div><span>{t('shipping')}</span><strong>{shipping === 0 ? t('free') : formatPrice(shipping)}</strong></div><div className="summary-total"><span>{t('total')}</span><strong>{formatPrice(subtotal + shipping)}</strong></div></aside>
      </div>
    </main>
  );
}
