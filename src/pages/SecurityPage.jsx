import { useEffect, useState } from 'react';
import { useLocale } from '../contexts/LocaleContext.jsx';
import SafeHtml from '../components/SafeHtml.jsx';
import { findDangerousParts, sanitizeReviewHtml, ALLOWED_TAGS } from '../shared/sanitize.js';

const SAMPLES_URL = `${import.meta.env.BASE_URL}xss-samples.json`;

export default function SecurityPage() {
  const { t } = useLocale();
  const [state, setState] = useState({ status: 'loading', items: [] });
  const [custom, setCustom] = useState('<b>Привет</b> <img src=x onerror=alert(1)>');

  useEffect(() => {
    const controller = new AbortController();
    fetch(SAMPLES_URL, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(String(response.status)); return response.json(); })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('bad format');
        setState({ status: 'ready', items: data.filter((item) => typeof item?.id === 'string' && typeof item.payload === 'string') });
      })
      .catch(() => { if (!controller.signal.aborted) setState({ status: 'error', items: [] }); });
    return () => controller.abort();
  }, []);

  // Подсчёт: sanitize -> разбор «мёртвым» парсером -> поиск запрещённого
  const rows = state.items.map((item) => {
    const clean = sanitizeReviewHtml(item.payload);
    return { ...item, clean, problems: findDangerousParts(clean) };
  });
  const passed = rows.filter((row) => row.problems.length === 0).length;

  return (
    <main className="page-shell security-page">
      <p className="eyebrow">{t('security')}</p>
      <h1>{t('securityTitle')}</h1>
      <p className="catalog-intro">{t('secIntro')}</p>
      <p className="allowed-tags">{t('secAllowed')}: {ALLOWED_TAGS.map((tag) => <code key={tag}>&lt;{tag}&gt;</code>)}</p>

      <section className="security-block">
        <h2 className="section-title">{t('secSamples')}</h2>
        {state.status === 'loading' && <div className="catalog-state" role="status"><span className="loading-spinner" />{t('reviewsLoading')}</div>}
        {state.status === 'error' && <div className="catalog-state catalog-warning" role="alert">{t('reviewsError')}</div>}
        {state.status === 'ready' && rows.length === 0 && <div className="catalog-state empty-state">{t('reviewsEmpty')}</div>}
        {rows.length > 0 && (
          <>
            <p className="security-score" role="status">{t('secPassed')}: <strong>{passed} / {rows.length}</strong></p>
            <div className="table-scroll">
              <table className="xss-table">
                <thead><tr><th>{t('secName')}</th><th>{t('secRaw')}</th><th>{t('secClean')}</th><th>{t('secResult')}</th></tr></thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>{row.name}</td>
                      <td><code>{row.payload}</code></td>
                      <td><code>{row.clean || '—'}</code></td>
                      <td className={row.problems.length ? 'is-bad' : 'is-good'}>{row.problems.length ? `✗ ${row.problems.join(', ')}` : `✓ ${t('secSafe')}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="security-block">
        <h2 className="section-title">{t('secTry')}</h2>
        <label className="try-field"><span className="visually-hidden">{t('secTry')}</span>
          <textarea value={custom} onChange={(event) => setCustom(event.target.value)} rows={3} maxLength={1000} />
        </label>
        <div className="try-result"><small>{t('secClean')}</small><code>{sanitizeReviewHtml(custom) || '—'}</code><small>{t('preview')}</small><SafeHtml html={custom} /></div>
      </section>

      <section className="security-block limits">
        <h2 className="section-title">{t('secLimitsTitle')}</h2>
        <ul>{['secLimit1', 'secLimit2', 'secLimit3', 'secLimit4'].map((key) => <li key={key}>{t(key)}</li>)}</ul>
      </section>
    </main>
  );
}
