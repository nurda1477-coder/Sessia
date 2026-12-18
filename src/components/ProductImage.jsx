import { useState } from 'react';
import TubArt from './TubArt.jsx';
import { useLocale } from '../contexts/LocaleContext.jsx';
import { safeImageUrl } from '../shared/safeUrl.js';

export default function ProductImage({ product, eager = false }) {
  const { pick } = useLocale();
  const [failed, setFailed] = useState(false);
  const src = safeImageUrl(product.image); // протокол проверяется ещё раз перед выводом
  if (src && !failed) {
    return <img className="product-photo" src={src} alt={product.name} loading={eager ? 'eager' : 'lazy'} referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
  }
  return <TubArt shape={product.shape} color={product.color} label={product.label} sub={pick(product.pack)} />;
}
