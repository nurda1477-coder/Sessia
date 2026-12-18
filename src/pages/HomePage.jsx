import { Link } from 'react-router-dom';
import { useLocale } from '../contexts/LocaleContext.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { CATEGORIES } from '../data/catalog.js';
import ProductCard from '../features/catalog/ProductCard.jsx';
import Athletes from '../components/Athletes.jsx';
import TubArt from '../components/TubArt.jsx';

const ticker = ['NO PAIN NO GAIN', 'WHEY', 'CREATINE', 'BCAA', 'PRE-WORKOUT', 'MASS', 'LIFT HEAVY', 'EAT · TRAIN · REPEAT'];

export default function HomePage() {
  const { t } = useLocale();
  const { products } = useProducts();
  const featured = products.filter((product) => product.source === 'catalog').sort((a, b) => b.popularity - a.popularity).slice(0, 4);
  const items = [...ticker, ...ticker];

  return (
    <main className="home-page">
      <section className="home-hero page-shell">
        <div className="hero-copy-block">
          <p className="eyebrow">{t('heroEyebrow')}</p>
          <h1><span className="outline">{t('heroT1')}</span><br /><em>{t('heroT2')}</em></h1>
          <p className="hero-copy">{t('heroCopy')}</p>
          <div className="hero-actions"><Link className="button button-primary" to="/catalog">{t('explore')} →</Link><Link className="button button-light" to="/catalog?category=protein">{t('cat_protein')}</Link></div>
        </div>
        <div className="hero-tubs" aria-hidden="true">
          <div className="hero-tub tub-a"><TubArt shape="tub" color="#ff3b1f" label="ISO WHEY" sub="908 G" /></div>
          <div className="hero-tub tub-b"><TubArt shape="bag" color="#ffb300" label="MASS" sub="2270 G" /></div>
          <div className="hero-tub tub-c"><TubArt shape="tub" color="#d50000" label="MADNESS" sub="300 G" /></div>
        </div>
        <div className="hero-stage"><Athletes className="hero-athletes" /></div>
      </section>
      <div className="ticker" aria-hidden="true"><div className="ticker-track">{items.map((word, index) => <span key={index}>{word}<i>✦</i></span>)}</div></div>
      <section className="perks page-shell">{['perkFree', 'perkOriginal', 'perkPay', 'perkAdvice'].map((key, index) => <div className="perk" key={key}><b>0{index + 1}</b><span>{t(key)}</span></div>)}</section>
      <section className="page-shell home-section">
        <h2 className="section-title">{t('categoriesTitle')}</h2>
        <div className="category-tiles">{CATEGORIES.map((category, index) => <Link className="category-tile" to={`/catalog?category=${category}`} key={category}><span className="tile-number">0{index + 1}</span><strong>{t(`goal_${category}`)}</strong><small>{t(`cat_${category}`)}</small><span className="tile-arrow">↗</span></Link>)}</div>
      </section>
      <section className="page-shell home-section">
        <div className="section-head"><h2 className="section-title">{t('featuredTitle')}</h2><Link className="text-link" to="/catalog">{t('viewAll')}</Link></div>
        <div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </section>
    </main>
  );
}
