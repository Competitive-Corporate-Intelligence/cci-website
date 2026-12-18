# cc-int.eu – CCI website

Static website of CCI – Competitive Corporate Intelligence Ltd., built with
[Astro](https://astro.build) + Tailwind CSS.
Every page is emitted as its own HTML file (`about.html`, `Contact.html`, …), so
it's not a single-page app.

```bash
npm install
npm run dev       # local dev server
npm run build     # output in dist/
npm run preview   # serve dist/ locally
```

## Deployment

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push
to `master`. One-time setup in the GitHub repository:

1. Settings → Pages → Source: **GitHub Actions**.
2. Custom domain `cc-int.eu` (also in `public/CNAME`), then tick **Enforce HTTPS**.
3. DNS: apex `A` records to GitHub Pages (185.199.108–111.153) and `www` CNAME to
   `<user>.github.io`, so `www.cc-int.eu` redirects to `cc-int.eu`.

## Where things live

| What | File |
| --- | --- |
| Company details, Apps Script URL, article link, privacy-draft flag | `src/config.json` |
| Menus (main + services submenu) | `src/data/nav.ts` |
| Pages | `src/pages/*.astro` |
| Header / footer / AI notice | `src/components/` |
| Logo & favicons (unchanged originals) | `public/` |
| Old-URL redirects | `astro.config.mjs` (`redirects`) and `src/pages/404.astro` |

## Contact form

The form posts to a Google Apps Script web app (`apps-script/`), which saves
each enquiry to a Google Sheet, emails info@cc-int.eu and sends the person a
confirmation. The script is maintained by hand in the Apps Script editor
(signed in as info@cc-int.eu), not deployed from this repo. For how to update
it, see `apps-script/README.md`. If `appsScriptUrl` in `src/config.json` is
empty, the form falls back to opening the visitor's email application.

## Privacy notice

`src/pages/privacy.astro` is a **draft** that matches what the site does now: no cookies,
no analytics, fonts served from the site itself, hosted on GitHub Pages. While `privacyNoticeDraft` is
`true` the page shows a "Draft" banner, is `noindex`, and is left out of the
sitemap. Set it to `false` after legal review.
