// Белый список протоколов для ссылок и картинок, которые пришли из данных (API, JSON).
// {текст} в атрибуте от javascript: не спасает — React экранирует HTML, но не смысл URL.
const ALLOWED_PROTOCOLS = ['http:', 'https:'];

export function safeHttpUrl(value) {
  if (typeof value !== 'string' || value.length > 2000) return '';
  try {
    const url = new URL(value.trim());
    return ALLOWED_PROTOCOLS.includes(url.protocol) ? url.href : '';
  } catch {
    return ''; // не абсолютный URL или мусор
  }
}

// Картинки грузим только по https (CSP img-src тоже не пустит http).
export function safeImageUrl(value) {
  const href = safeHttpUrl(value);
  return href.startsWith('https:') ? href : href.replace(/^http:/, 'https:');
}
