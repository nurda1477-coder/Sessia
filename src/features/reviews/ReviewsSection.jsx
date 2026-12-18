import { useEffect, useId, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext.jsx';
import SafeHtml from '../../components/SafeHtml.jsx';
import { safeHttpUrl } from '../../shared/safeUrl.js';
import { reviewValidators } from '../../shared/validation.js';
import { useReviews } from './ReviewsContext.jsx';

const REVIEWS_URL = `${import.meta.env.BASE_URL}reviews.json`;

// Данные из JSON не доверенные: проверяем форму каждой записи.
function isReview(item) {
  return item && typeof item.id === 'string' && typeof item.productId === 'string' && typeof item.author === 'string'
    && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 && typeof item.text === 'string';
}

function Stars({ value }) {
  return <span className="stars" aria-label={`${value} / 5`}>{'★'.repeat(value)}<i>{'★'.repeat(5 - value)}</i></span>;
}

function ReviewItem({ review }) {
  const profile = safeHttpUrl(review.authorUrl); // javascript:alert(1) превращается в '' и ссылки нет
  return (
    <article className="review">
      <header>
        {profile
          ? <a className="review-author" href={profile} target="_blank" rel="noopener noreferrer">{review.author}</a>
          : <strong className="review-author">{review.author}</strong>}
        <Stars value={review.rating} />
        <time>{review.date}</time>
      </header>
      <SafeHtml html={review.text} />
    </article>
  );
}

function ReviewForm({ productId }) {
  const { t } = useLocale();
  const { addReview } = useReviews();
  const formId = useId();
  const [values, setValues] = useState({ author: '', rating: '5', text: '' });
  const [submitted, setSubmitted] = useState(false);
  const errors = Object.fromEntries(Object.entries(reviewValidators).map(([field, check]) => [field, check(values[field])]).filter(([, key]) => key));
  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    addReview({
      id: `local-${Date.now()}`, productId, author: values.author.trim(), rating: Number(values.rating),
      date: new Date().toISOString().slice(0, 10), text: values.text.trim(), authorUrl: '',
    });
    setValues({ author: '', rating: '5', text: '' });
    setSubmitted(false);
  }

  const show = (field) => submitted && errors[field];
  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate>
      <h3>{t('leaveReview')}</h3>
      <div className="form-grid">
        <label>{t('yourName')}
          <input id={`${formId}-author`} value={values.author} onChange={set('author')} maxLength={40} autoComplete="nickname" aria-invalid={Boolean(show('author'))} />
          {show('author') && <span className="field-error" role="alert">{t(errors.author)}</span>}
        </label>
        <label>{t('yourRating')}
          <select value={values.rating} onChange={set('rating')}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}</select>
        </label>
        <label className="form-wide">{t('yourReview')}
          <textarea value={values.text} onChange={set('text')} rows={4} maxLength={1000} aria-invalid={Boolean(show('text'))} aria-describedby={`${formId}-hint`} />
          <small id={`${formId}-hint`}>{t('reviewHint')}</small>
          {show('text') && <span className="field-error" role="alert">{t(errors.text)}</span>}
        </label>
      </div>
      {values.text.trim() && <div className="review-preview"><small>{t('preview')}</small><SafeHtml html={values.text} /></div>}
      <button className="button button-primary" type="submit">{t('publish')}</button>
    </form>
  );
}

export default function ReviewsSection({ productId }) {
  const { t } = useLocale();
  const { added } = useReviews();
  const [state, setState] = useState({ status: 'loading', items: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetch(REVIEWS_URL, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(String(response.status)); return response.json(); })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('bad format');
        setState({ status: 'ready', items: data.filter(isReview) });
      })
      .catch(() => { if (!controller.signal.aborted) setState({ status: 'error', items: [] }); });
    return () => controller.abort();
  }, []);

  const list = [...added, ...state.items].filter((review) => review.productId === productId);

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="section-title">{t('reviewsTitle')}</h2>
      {state.status === 'loading' && <div className="catalog-state" role="status"><span className="loading-spinner" />{t('reviewsLoading')}</div>}
      {state.status === 'error' && <div className="catalog-state catalog-warning" role="alert">{t('reviewsError')}</div>}
      {state.status === 'ready' && list.length === 0 && <div className="catalog-state empty-state">{t('reviewsEmpty')}</div>}
      <div className="review-list">{list.map((review) => <ReviewItem key={review.id} review={review} />)}</div>
      <p className="review-note">{t('reviewsNote')}</p>
      <ReviewForm productId={productId} />
    </section>
  );
}
