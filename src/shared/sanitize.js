// Единственное место, где разрешён небезопасный HTML: отзывы с форматированием.
// DOMPurify оставляет только теги и атрибуты из белого списка; всё остальное вырезается.
import DOMPurify from 'dompurify';

export const ALLOWED_TAGS = ['b', 'strong', 'i', 'em', 'u', 'br', 'p', 'ul', 'ol', 'li', 'a'];
export const ALLOWED_ATTR = ['href'];

const purifier = DOMPurify(window);

// Любая ссылка в отзыве: только http(s), открывается в новой вкладке без доступа к window.opener.
purifier.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

// Chrome пишет в консоль нарушение CSP даже когда обработчик onerror=... лишь разбирается (не исполняется)
// в «мёртвом» документе. Чтобы консоль честного сайта оставалась чистой, перед DOMPurify имена
// on*-атрибутов внутри тегов переименовываются. Это НЕ защита: защищает DOMPurify (он вырежет и их).
const INLINE_HANDLER = /(?<=<[a-z][^>]*[\s"'/])on([a-z]+)(?=\s*=)/gi;
const defuse = (html) => html.replace(INLINE_HANDLER, 'data-removed-on$1');

export function sanitizeReviewHtml(dirty) {
  return purifier.sanitize(defuse(String(dirty ?? '')), {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: /^https?:/i, // javascript:, data:, vbscript: не проходят
    ADD_ATTR: ['target', 'rel'], // их ставит только наш хук
  });
}

// Проверка результата для страницы /security: разбираем очищенную строку в «мёртвом» документе
// (DOMParser не исполняет скрипты) и ищем то, чего быть не должно.
export function findDangerousParts(cleanHtml) {
  const doc = new DOMParser().parseFromString(`<body>${cleanHtml}</body>`, 'text/html');
  const problems = [];
  doc.body.querySelectorAll('*').forEach((element) => {
    if (!ALLOWED_TAGS.includes(element.tagName.toLowerCase())) problems.push(`<${element.tagName.toLowerCase()}>`);
    for (const attribute of element.attributes) {
      if (/^on/i.test(attribute.name)) problems.push(attribute.name);
      if (['href', 'src'].includes(attribute.name) && !/^https?:/i.test(attribute.value)) problems.push(`${attribute.name}=${attribute.value}`);
    }
  });
  return problems;
}
