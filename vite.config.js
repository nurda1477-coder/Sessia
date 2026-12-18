import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// При публикации на GitHub Pages base берётся из имени репозитория.
const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'Mutant';

// В режиме разработки Vite сам вставляет инлайн-скрипты (React Refresh), и строгая CSP
// ломает `npm run dev`. Поэтому в dev мета-тег CSP убирается; в сборке (`npm run build`)
// и на опубликованном сайте политика из index.html действует полностью.
const relaxCspInDev = {
  name: 'relax-csp-in-dev',
  apply: 'serve',
  transformIndexHtml: (html) => html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ''),
};

export default defineConfig({
  plugins: [react(), relaxCspInDev],
  base: process.env.GITHUB_ACTIONS ? `/${repositoryName}/` : '/',
});
