import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwind from '@astrojs/tailwind';
import config from './src/config.json' with { type: 'json' };

export default defineConfig({
  site: 'https://cc-int.eu',
  output: 'static',
  // Emit about.html, services.html, Contact.html … so the URLs of the
  // previous site keep working.
  build: { format: 'file' },
  trailingSlash: 'never',
  // Old URLs that no longer exist. Each becomes a small HTML page with a
  // meta refresh and a canonical link to the new location.
  // (contact.html → Contact.html is handled in 404.astro, because the two
  // names collide on case-insensitive file systems.)
  redirects: {
    '/knowledge-hub': '/publications.html',
    '/knowledgehub': '/publications.html',
    '/thank-you': '/Contact.html',
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !/(knowledge-?hub|thank-you|404)/.test(page) &&
        !(config.privacyNoticeDraft && page.includes('privacy')),
      // Pages are emitted as *.html files (build.format: 'file').
      serialize: (item) => {
        if (!item.url.endsWith('/') && !item.url.endsWith('.html')) item.url += '.html';
        return item;
      },
    }),
    tailwind(),
  ],
});
