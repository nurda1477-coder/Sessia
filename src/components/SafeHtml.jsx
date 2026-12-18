import { useMemo } from 'react';
import { sanitizeReviewHtml } from '../shared/sanitize.js';

// ЕДИНСТВЕННОЕ место в проекте с dangerouslySetInnerHTML.
// Перед выводом строка всегда проходит DOMPurify с белым списком тегов (shared/sanitize.js).
export default function SafeHtml({ html, className = '' }) {
  const clean = useMemo(() => sanitizeReviewHtml(html), [html]);
  return <div className={`rich-text ${className}`.trim()} dangerouslySetInnerHTML={{ __html: clean }} />;
}
